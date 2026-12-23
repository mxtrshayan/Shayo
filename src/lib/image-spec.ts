export type ImageSpec = {
  label: string;
  minWidth: number;
  minHeight: number;
  recommended: string;
  minRatio: number;
  maxRatio: number;
  ratioText: string;
};
// Product photos are shown in a 1:1.1 card and a 1:1 detail view.
export const productImageSpec: ImageSpec = {
  label: "Product image",
  minWidth: 800,
  minHeight: 800,
  recommended: "1200 × 1200 px",
  minRatio: 0.85,
  maxRatio: 1.15,
  ratioText: "square (1:1)",
};
// Sale banners are shown wide on the sale page and home page.
export const bannerImageSpec: ImageSpec = {
  label: "Sale banner",
  minWidth: 1200,
  minHeight: 400,
  recommended: "1600 × 600 px",
  minRatio: 2,
  maxRatio: 3.2,
  ratioText: "wide (about 8:3)",
};
// The home page hero image fills the large panel beside the main heading. It is
// cropped to fit (wide on desktop, closer to square on phones), so keep the
// subject near the centre.
export const heroImageSpec: ImageSpec = {
  label: "Hero image",
  minWidth: 1200,
  minHeight: 900,
  recommended: "1600 × 1200 px",
  minRatio: 0.9,
  maxRatio: 1.8,
  ratioText: "landscape (about 4:3)",
};
export const imageSpecs = {
  product: productImageSpec,
  banner: bannerImageSpec,
  hero: heroImageSpec,
};
export type ImageKind = keyof typeof imageSpecs;
export function checkDimensions(
  width: number,
  height: number,
  spec: ImageSpec,
): string | null {
  if (width < spec.minWidth || height < spec.minHeight)
    return `${spec.label} must be at least ${spec.minWidth} × ${spec.minHeight} px. This one is ${width} × ${height} px. Recommended: ${spec.recommended}.`;
  const ratio = width / height;
  if (ratio < spec.minRatio || ratio > spec.maxRatio)
    return `${spec.label} must be ${spec.ratioText}. This one is ${width} × ${height} px. Recommended: ${spec.recommended}.`;
  return null;
}
