export type ActiveSale = {
  id: string;
  slug: string;
  title: string;
  discountPercent: number;
  active: boolean;
  startsAt: Date;
  endsAt: Date | null;
};
export function saleIsLive(
  sale: Pick<ActiveSale, "active" | "startsAt" | "endsAt"> | null | undefined,
  now = new Date(),
) {
  return Boolean(
    sale && sale.active && sale.startsAt <= now && (!sale.endsAt || sale.endsAt > now),
  );
}
// Single source of truth for the price a customer pays, in paisa.
export function effectivePricePaisa(
  basePaisa: number,
  sale: Parameters<typeof saleIsLive>[0] & { discountPercent: number } | null | undefined,
) {
  return saleIsLive(sale) && sale
    ? Math.round((basePaisa * (100 - sale.discountPercent)) / 100)
    : basePaisa;
}
