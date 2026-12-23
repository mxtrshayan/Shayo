// Runs before `next start` (see package.json "start").
//
// 1. Backs up the SQLite database (products, orders, settings) to a
//    "backups" folder next to it, keeping the newest copies.
// 2. Applies any new Prisma migrations, but only after a successful backup.
//    `prisma migrate deploy` only adds pending migrations; it never resets
//    or deletes data.
// 3. Always exits 0, so the store still starts even if a step fails.
//
// Uploaded images are never touched: they live in APP_DATA_DIR
// (/home/data/uploads on Azure), outside the deployed code.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const KEEP_BACKUPS = 15;
const log = (message) => console.log(`[prestart] ${message}`);
const warn = (message) => console.error(`[prestart] WARNING: ${message}`);

async function backupDatabase(databasePath) {
  if (!existsSync(databasePath)) {
    log(`No database at ${databasePath} yet; nothing to back up.`);
    return true;
  }
  const directory = path.join(path.dirname(databasePath), "backups");
  const prefix = `${path.basename(databasePath, path.extname(databasePath))}-`;
  mkdirSync(directory, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const target = path.join(directory, `${prefix}${stamp}.db`);
  const database = new Database(databasePath, { fileMustExist: true });
  try {
    // SQLite online backup: a consistent copy even while the file is in use.
    await database.backup(target);
  } finally {
    database.close();
  }
  log(`Database backed up to ${target}`);
  // Remove only this script's own oldest backups.
  const backups = readdirSync(directory)
    .filter((file) => file.startsWith(prefix) && file.endsWith(".db"))
    .sort();
  for (const file of backups.slice(0, -KEEP_BACKUPS))
    rmSync(path.join(directory, file));
  return true;
}

function applyMigrations() {
  const prisma = path.join(process.cwd(), "node_modules", ".bin", "prisma");
  const result = spawnSync(prisma, ["migrate", "deploy"], {
    stdio: "inherit",
    env: process.env,
  });
  if (result.status === 0) {
    log("Database migrations are up to date.");
    return;
  }
  warn(
    "Applying database migrations failed. The store will still start. " +
      "Open the Azure SSH console and run `npx prisma migrate deploy` in /home/site/wwwroot to see the error.",
  );
}

const databaseUrl = process.env.DATABASE_URL?.trim();
if (!databaseUrl) {
  warn("DATABASE_URL is not set; skipping backup and migrations.");
} else {
  const databasePath = path.resolve(databaseUrl.replace(/^file:/, ""));
  let backedUp = false;
  try {
    backedUp = await backupDatabase(databasePath);
  } catch (error) {
    warn(`Database backup failed (${error?.message ?? error}).`);
  }
  if (backedUp) applyMigrations();
  else warn("Skipping migrations because the backup did not succeed.");
}
process.exit(0);
