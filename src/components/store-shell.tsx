"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  ChevronDown,
  Check,
  Heart,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Truck,
  X,
  MessageCircle,
} from "lucide-react";
import { useShop } from "./shop-provider";
import { money, otherServices, parentCompanyUrl, whatsapp } from "@/lib/shop";
export function StoreShell({ children }: { children: ReactNode }) {
  const shop = useShop(),
    [menu, setMenu] = useState(false);
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.12 },
    );
    document
      .querySelectorAll(
        ".section-top,.category-tile,.brand-note-inner,.faq-item",
      )
      .forEach((el) => {
        el.classList.add("scroll-reveal");
        observer.observe(el);
      });
    return () => observer.disconnect();
  }, []);
  const count = shop.lines.reduce((s, x) => s + x.quantity, 0),
    items = shop.lines.map((x) => ({
      ...x,
      p: shop.products.find((p) => p.id === x.productId),
    })),
    total = items.reduce((s, x) => s + (x.p?.price ?? 0) * x.quantity, 0),
    remaining = Math.max(0, shop.settings.freeDeliveryPaisa / 100 - total);
  useEffect(() => {
    if (!shop.bagOpen) return;
    const previous = document.activeElement as HTMLElement;
    close.current?.focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") shop.setBagOpen(false);
      if (e.key === "Tab") {
        const focusable = Array.from(
          document.querySelectorAll<HTMLElement>(
            ".bag-panel a,.bag-panel button",
          ),
        );
        const first = focusable[0],
          last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", handler);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = old;
      previous?.focus();
    };
  }, [shop.bagOpen, shop.setBagOpen]);
  return (
    <div className="store">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {shop.settings.showAnnouncement && shop.settings.announcementText && (
        <div className="announcement">
          {shop.settings.announcementText}{" "}
          <span>
            Free delivery over {money(shop.settings.freeDeliveryPaisa / 100)}
          </span>
        </div>
      )}
      <header className="store-header">
        <Link
          href="/"
          className="wordmark"
          aria-label={`${shop.settings.storeName} home`}
        >
          {shop.settings.storeName.toLowerCase()}
        </Link>
        <nav
          className={menu ? "store-nav is-open" : "store-nav"}
          aria-label="Main navigation"
        >
          <Link href="/products" onClick={() => setMenu(false)}>
            Shop
          </Link>
          {shop.sale && (
            <Link
              href="/products?sale=1"
              className="nav-sale"
              onClick={() => setMenu(false)}
            >
              Sale
            </Link>
          )}
          <Link href="/products?featured=1" onClick={() => setMenu(false)}>
            Featured
          </Link>
          <div className="nav-drop">
            <button type="button" aria-haspopup="true">
              Categories <ChevronDown size={13} />
            </button>
            <div className="nav-drop-menu">
              {shop.categories.map((c) => (
                <Link
                  key={c}
                  href={`/products?category=${encodeURIComponent(c)}`}
                  onClick={() => setMenu(false)}
                >
                  {c}
                </Link>
              ))}
            </div>
          </div>
          <Link href="/about" onClick={() => setMenu(false)}>
            About
          </Link>
          <Link href="/track" onClick={() => setMenu(false)}>
            Track order
          </Link>
        </nav>
        <div className="header-tools">
          <Link
            href="/products?search=1"
            className="icon-btn"
            aria-label="Search products"
          >
            <Search size={19} />
          </Link>
          <Link
            href="/products?saved=1"
            className="icon-btn wishlist-nav"
            aria-label="Saved products"
          >
            <Heart size={19} />
            {shop.saved.length > 0 && <i />}
          </Link>
          <button
            className="bag-trigger"
            onClick={() => shop.setBagOpen(true)}
            aria-label={`Open cart, ${count} items`}
          >
            <ShoppingBag size={18} />
            <span className="bag-word">Cart</span>
            <b>{count}</b>
          </button>
          <button
            className="icon-btn mobile-menu"
            aria-label="Toggle menu"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="store-footer">
        <div className="footer-columns">
          <div>
            <Link href="/" className="wordmark">
              {shop.settings.storeName.toLowerCase()}
            </Link>
            <p>{shop.settings.tagline}</p>
            <a
              href={whatsapp(shop.settings.whatsappNumber)}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={14} /> Chat on WhatsApp
            </a>
            {shop.settings.contactEmail && (
              <a href={`mailto:${shop.settings.contactEmail}`}>
                {shop.settings.contactEmail}
              </a>
            )}
          </div>
          <div>
            <b>Shop</b>
            <Link href="/products">All products</Link>
            {shop.sale && <Link href="/products?sale=1">Sale</Link>}
            {shop.categories.slice(0, 5).map((c) => (
              <Link
                key={c}
                href={`/products?category=${encodeURIComponent(c)}`}
              >
                {c}
              </Link>
            ))}
          </div>
          <div>
            <b>Help</b>
            <Link href="/track">Track an order</Link>
            <Link href="/help">Delivery & returns</Link>
            <Link href="/help#privacy">Privacy</Link>
            <Link href="/about">About us</Link>
          </div>
          <div>
            <b>Delivery & payment</b>
            <p>
              Delivery in {shop.settings.deliveryCity} only.
              <br />
              {shop.settings.codEnabled ? "Cash on delivery available." : "Pay by wallet transfer."}
            </p>
            {shop.settings.businessHours && (
              <p>{shop.settings.businessHours}</p>
            )}
            {shop.settings.storeAddress && <p>{shop.settings.storeAddress}</p>}
            <div className="social-links">
              {(
                [
                  ["Instagram", shop.settings.instagramUrl],
                  ["Facebook", shop.settings.facebookUrl],
                  ["TikTok", shop.settings.tiktokUrl],
                  ["YouTube", shop.settings.youtubeUrl],
                  ["LinkedIn", shop.settings.linkedinUrl],
                ] as const
              )
                .filter(([, url]) => url)
                .map(([label, url]) => (
                  <a key={label} href={url!} target="_blank" rel="noreferrer">
                    {label}
                  </a>
                ))}
            </div>
          </div>
          <div className="footer-services">
            <b>Other services</b>
            {otherServices.map((service) => (
              <a
                key={service.title}
                href={whatsapp(
                  shop.settings.whatsappNumber,
                  `Hi, I need help with: ${service.title}`,
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{service.title}</span>
                <small>{service.detail}</small>
              </a>
            ))}
            <a href={parentCompanyUrl} target="_blank" rel="noopener noreferrer">
              <span>Software development</span>
              <small>Websites, apps and custom software by shyonlabs.tech</small>
            </a>
          </div>
        </div>
        <div className="footer-bottomline">
          <span>© 2026 {shop.settings.storeName}. All rights reserved.</span>
          <span>{shop.settings.tagline}</span>
          <Link href="/admin">Admin</Link>
        </div>
      </footer>
      {shop.toast && (
        <div role="status" className="toast">
          <Check size={17} />
          {shop.toast}
          <button
            className="icon-btn"
            onClick={() => shop.setToast("")}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      )}
      {shop.bagOpen && (
        <div className="bag-overlay" onClick={() => shop.setBagOpen(false)}>
          <aside
            className="bag-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="bag-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bag-head">
              <h2 id="bag-title">
                Your cart <span>({count})</span>
              </h2>
              <button
                ref={close}
                className="icon-btn"
                onClick={() => shop.setBagOpen(false)}
                aria-label="Close bag"
              >
                <X />
              </button>
            </div>
            {count ? (
              <>
                <div className="delivery-progress">
                  <Truck size={17} />
                  <p>
                    {remaining ? (
                      <>
                        Add <b>{money(remaining)}</b> more for free delivery.
                      </>
                    ) : (
                      <>
                        <b>You get free delivery.</b>
                      </>
                    )}
                  </p>
                  <div>
                    <i
                      style={{
                        width: `${Math.min(100, (total / (shop.settings.freeDeliveryPaisa / 100)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="bag-lines">
                  {items.map((x) => (
                    <div className="bag-line" key={x.productId}>
                      <img
                        src={x.p?.image || "/images/studio-headphones.webp"}
                        alt={x.p?.name || "Unavailable product"}
                      />
                      <div>
                        <small>{x.p?.category}</small>
                        <h3>
                          {x.p?.name || "This product is no longer available"}
                        </h3>
                        <b>{money(x.p?.price ?? 0)}</b>
                        <div className="quantity">
                          <button
                            aria-label="Decrease quantity"
                            onClick={() =>
                              shop.quantity(x.productId, x.quantity - 1)
                            }
                          >
                            <Minus size={12} />
                          </button>
                          <span>{x.quantity}</span>
                          <button
                            aria-label="Increase quantity"
                            disabled={
                              x.quantity >= (x.p?.stock ?? 0) ||
                              x.quantity >= 20
                            }
                            onClick={() =>
                              shop.quantity(x.productId, x.quantity + 1)
                            }
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                      <button
                        className="icon-btn"
                        aria-label="Remove product"
                        onClick={() => shop.quantity(x.productId, 0)}
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="bag-bottom">
                  <p>
                    <span>Subtotal</span>
                    <b>{money(total)}</b>
                  </p>
                  <small>
                    Delivery is added at checkout. Prices are in PKR.
                  </small>
                  <Link
                    href="/checkout"
                    className="button primary full"
                    onClick={() => shop.setBagOpen(false)}
                  >
                    Checkout <ArrowRight size={17} />
                  </Link>
                  <button
                    className="underlink"
                    onClick={() => shop.setBagOpen(false)}
                  >
                    Continue shopping
                  </button>
                </div>
              </>
            ) : (
              <div className="empty-state">
                <ShoppingBag size={40} />
                <h3>Your cart is empty</h3>
                <p>Add a product to get started.</p>
                <Link
                  className="button primary"
                  href="/products"
                  onClick={() => shop.setBagOpen(false)}
                >
                  Browse products <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
