"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Truck,
  ShieldCheck,
  MessageCircle,
  PackageCheck,
  Plus,
  Minus,
} from "lucide-react";
import { StoreShell } from "@/components/store-shell";
import { ProductCard } from "@/components/product-card";
import { useShop } from "@/components/shop-provider";
import { money, whatsapp } from "@/lib/shop";

export default function Home() {
  const shop = useShop(),
    [category, setCategory] = useState("All"),
    [faq, setFaq] = useState<number | null>(0);
  const { settings } = shop;
  const featured = shop.products.filter((p) => p.featured);
  const shown = (featured.length ? featured : shop.products)
    .filter((p) => category === "All" || p.category === category)
    .slice(0, 8);
  const onSale = shop.products.filter((p) => p.salePercent).slice(0, 4);
  const heroImage = settings.heroImage || null;
  // Without an admin-chosen hero image, feature the first product photo.
  const heroProduct = heroImage
    ? null
    : (shop.products.find((p) => p.image) ?? null);
  return (
    <StoreShell>
      <section className="home-hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <i /> {settings.storeName}
          </div>
          <h1>{settings.tagline}</h1>
          <p>{settings.heroSubtitle}</p>
          <Link className="button primary" href="/products">
            Shop now <ArrowUpRight size={19} />
          </Link>
        </div>
        <div className={heroImage ? "hero-scene has-custom" : "hero-scene"}>
          {heroImage ? (
            <img
              className="hero-custom-image"
              src={heroImage}
              alt={`${settings.storeName} featured products`}
              fetchPriority="high"
            />
          ) : (
            <div className="scene-orbit" />
          )}
          {heroProduct && (
            <div className="hero-product">
              <img
                src={heroProduct.image!}
                alt={heroProduct.name}
                fetchPriority="high"
              />
            </div>
          )}
          {heroProduct && (
            <div className="scene-bottom">
              <div>
                <small>{heroProduct.category}</small>
                <strong>{heroProduct.name}</strong>
              </div>
              <Link
                href={`/products/${heroProduct.slug}`}
                className="scene-arrow"
                aria-label={`View ${heroProduct.name}`}
              >
                <ArrowUpRight size={24} />
              </Link>
            </div>
          )}
        </div>
      </section>
      <div className="benefits-strip">
        <div>
          <Truck size={18} />
          <span>Delivery in {settings.deliveryCity}</span>
        </div>
        <span className="strip-dot">•</span>
        <div>
          <PackageCheck size={18} />
          <span>
            {settings.codEnabled ? "Cash on delivery" : "Wallet payments"}
          </span>
        </div>
        <span className="strip-dot">•</span>
        <div>
          <ShieldCheck size={18} />
          <span>Quality checked</span>
        </div>
        <span className="strip-dot">•</span>
        <div>
          <MessageCircle size={18} />
          <span>WhatsApp support</span>
        </div>
      </div>
      {shop.sale && (
        <section className="sale-strip page-width">
          {shop.sale.bannerImage && (
            <img src={shop.sale.bannerImage} alt={shop.sale.title} />
          )}
          <div>
            <span className="eyebrow">SALE · {shop.sale.discountPercent}% OFF</span>
            <h2>{shop.sale.title}</h2>
            {shop.sale.description && <p>{shop.sale.description}</p>}
            <Link className="button primary" href="/products?sale=1">
              Shop the sale <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      )}
      {onSale.length > 0 && (
        <section className="collection-section page-width">
          <div className="section-top">
            <div>
              <h2>On sale</h2>
            </div>
            <Link className="arrow-link" href="/products?sale=1">
              See all sale items <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="product-grid">
            {onSale.map((p, i) => (
              <ProductCard product={p} index={i} key={p.id} />
            ))}
          </div>
        </section>
      )}
      <section className="collection-section page-width" id="collection">
        <div className="section-top">
          <div>
            <h2>Featured products</h2>
          </div>
          <div className="section-description">
            <Link className="arrow-link" href="/products">
              View all products <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
        <div className="category-tabs" aria-label="Filter featured products">
          {["All", ...shop.categories].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={category === c ? "selected" : ""}
            >
              {c}
            </button>
          ))}
        </div>
        {shop.loading ? (
          <div className="product-grid">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton" />
            ))}
          </div>
        ) : shop.error ? (
          <div role="alert" className="empty-state">
            <p>{shop.error}</p>
            <button className="button" onClick={() => shop.refresh()}>
              Try again
            </button>
          </div>
        ) : shown.length ? (
          <div className="product-grid">
            {shown.map((p, i) => (
              <ProductCard product={p} index={i} key={p.id} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No products in this category yet.</p>
            <Link href="/products" className="arrow-link">
              Browse all products <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </section>
      <section className="category-section page-width">
        <div className="section-top">
          <div>
            <h2>Shop by category</h2>
          </div>
          <Link href="/products" className="arrow-link">
            All products <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="category-grid">
          {shop.categories.map((c, i) => (
            <Link
              href={`/products?category=${encodeURIComponent(c)}`}
              className="category-tile"
              key={c}
            >
              <span className="category-number">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3>{c}</h3>
              </div>
              <ArrowUpRight size={20} />
            </Link>
          ))}
        </div>
      </section>
      <section className="faq-section page-width">
        <div>
          <h2>Questions</h2>
          <p>Need something else? Message us.</p>
          <a className="arrow-link" href={whatsapp(settings.whatsappNumber)}>
            Chat on WhatsApp <ArrowUpRight size={17} />
          </a>
        </div>
        <div className="faq-list">
          {[
            [
              "Where do you deliver?",
              `${settings.deliveryNote} Orders outside ${settings.deliveryCity} cannot be placed at the moment.`,
            ],
            [
              "How can I pay?",
              settings.codEnabled
                ? "Pay cash when your order arrives. If wallet payments are enabled, you will also see Easypaisa or JazzCash details at checkout."
                : "Pay by Easypaisa or JazzCash transfer. The account details are shown at checkout.",
            ],
            [
              "How much is delivery?",
              `Delivery is ${money(settings.deliveryFeePaisa / 100)}. Orders of ${money(settings.freeDeliveryPaisa / 100)} or more get free delivery. You see the total before you order.`,
            ],
            [
              "How do I track or change my order?",
              "Use Track order with your order number and mobile number, or message us on WhatsApp with your order details.",
            ],
          ].map(([q, a], i) => (
            <div className="faq-item" key={q}>
              <button
                aria-expanded={faq === i}
                aria-controls={`faq-${i}`}
                onClick={() => setFaq(faq === i ? null : i)}
              >
                {q}
                {faq === i ? <Minus size={18} /> : <Plus size={18} />}
              </button>
              {faq === i && <p id={`faq-${i}`}>{a}</p>}
            </div>
          ))}
        </div>
      </section>
    </StoreShell>
  );
}
