"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { StoreShell } from "@/components/store-shell";
import { ProductCard } from "@/components/product-card";
import { useShop } from "@/components/shop-provider";
function Collection() {
  const params = useSearchParams(),
    shop = useShop();
  const [category, setCategory] = useState(params.get("category") || "All"),
    [query, setQuery] = useState(""),
    [sort, setSort] = useState("featured");
  const onlySaved = params.get("saved") === "1",
    onlySale = params.get("sale") === "1",
    onlyFeatured = params.get("featured") === "1";
  const categories = ["All", ...shop.categories];
  const products = shop.products
    .filter(
      (p) =>
        (category === "All" || p.category === category) &&
        (!onlySaved || shop.saved.includes(p.id)) &&
        (!onlySale || p.salePercent) &&
        (!onlyFeatured || p.featured) &&
        `${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : sort === "name"
            ? a.name.localeCompare(b.name)
            : 0,
    );
  return (
    <StoreShell>
      <section className="collection-hero page-width">
        <h1>
          {onlySaved
            ? "Saved products"
            : onlySale
              ? (shop.sale?.title ?? "Sale")
              : onlyFeatured
                ? "Featured products"
                : category !== "All"
                  ? category
                  : "All products"}
        </h1>
        {onlySale && shop.sale?.bannerImage && (
          <img
            className="sale-banner"
            src={shop.sale.bannerImage}
            alt={shop.sale.title}
          />
        )}
        {onlySale && shop.sale && (
          <p>
            {shop.sale.discountPercent}% off
            {shop.sale.description ? `. ${shop.sale.description}` : "."}
          </p>
        )}
        {onlySale && !shop.sale && !shop.loading && (
          <p>There is no sale running right now. Check back soon.</p>
        )}
      </section>
      <section className="catalog page-width">
        <div className="catalog-toolbar">
          <label className="catalog-search">
            <Search size={18} />
            <input
              autoFocus={params.get("search") === "1"}
              placeholder="Search products"
              aria-label="Search collection"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                className="icon-btn"
                aria-label="Clear search"
                onClick={() => setQuery("")}
              >
                <X size={15} />
              </button>
            )}
          </label>
          <label className="sort-control">
            <SlidersHorizontal size={15} />
            <span className="sr-only">Sort products</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </label>
        </div>
        <div className="category-tabs">
          {categories.map((c) => (
            <button
              key={c}
              className={category === c ? "selected" : ""}
              onClick={() => setCategory(c)}
            >
              {c === "All" ? "All" : c}
            </button>
          ))}
        </div>
        <p className="result-count">
          {products.length} {products.length === 1 ? "product" : "products"}
        </p>
        {shop.loading ? (
          <div className="product-grid">
            {[1, 2, 3, 4].map((i) => (
              <div className="skeleton" key={i} />
            ))}
          </div>
        ) : shop.error ? (
          <div className="empty-state" role="alert">
            <p>{shop.error}</p>
            <button onClick={() => shop.refresh()} className="button primary">
              Try again
            </button>
          </div>
        ) : products.length ? (
          <div className="product-grid">
            {products.map((p, i) => (
              <ProductCard product={p} key={p.id} index={i} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={35} />
            <h2>{onlySaved ? "Nothing saved yet" : "No products found"}</h2>
            <p>
              {onlySaved
                ? "Tap the heart on a product to save it here."
                : "Try a different search or category."}
            </p>
            <button
              className="button primary"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
            >
              Reset filters
            </button>
          </div>
        )}
      </section>
    </StoreShell>
  );
}
function CollectionRoute() {
  const params = useSearchParams();
  return <Collection key={params.toString()} />;
}
export default function ProductsPage() {
  return (
    <Suspense
      fallback={<div className="empty-state">Loading products…</div>}
    >
      <CollectionRoute />
    </Suspense>
  );
}
