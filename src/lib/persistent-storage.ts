import path from "node:path";

/**
 * Return the persistent app-data directory when configured. On Azure App
 * Service, HOME is /home, which survives app restarts and deployments.
 */
export function getPersistentDataDirectory() {
  const configured = process.env.APP_DATA_DIR?.trim();
  if (configured) return path.resolve(configured);
  if (process.env.NODE_ENV === "production") {
    return path.join(process.env.HOME ?? process.cwd(), "data");
  }
  return null;
}

export function getProductUploadDirectory() {
  const dataDirectory = getPersistentDataDirectory();
  return dataDirectory
    ? path.join(dataDirectory, "uploads", "products")
    : path.join(process.cwd(), "public", "uploads", "products");
}
