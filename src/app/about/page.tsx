"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { StoreShell } from "@/components/store-shell";
import { useShop } from "@/components/shop-provider";
export default function About() {
  const { settings } = useShop();
  return (
    <StoreShell>
      <section className="about-intro page-width">
        <h1>About us</h1>
        <div className="about-grid">
          <p>
            {settings.storeName} sells phone accessories and everyday gadgets:
            chargers, power banks, cables, phone covers, OTG and USB drives,
            card readers and earbuds.
          </p>
          <p>
            We deliver in {settings.deliveryCity}. You see the price, stock and
            delivery cost before you order
            {settings.codEnabled ? ", and you can pay cash on delivery" : ""}.
          </p>
        </div>
      </section>
      <section className="about-family page-width" aria-labelledby="parent-company">
        <div>
          <span className="eyebrow">Parent company</span>
          <h2 id="parent-company">Shyon Labs</h2>
        </div>
        <div>
          <p>
            {settings.storeName} is owned and run by{" "}
            <a
              href="https://www.shyonlabs.tech/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Shyon Labs
            </a>
            , its parent company.
          </p>
          <p>
            Shyon Labs is owned by Shayan Shahid, a software engineer and tech
            expert. He believes good products and services should be affordable,
            so quality and fair prices guide everything we sell.
          </p>
          <p>
            <a
              className="arrow-link"
              href="https://www.shyonlabs.tech/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit shyonlabs.tech <ArrowUpRight size={15} />
            </a>
          </p>
        </div>
      </section>
      <section className="about-values page-width">
        <div className="values-grid">
          {[
            [
              "01",
              "Quality at fair prices",
              "We choose products that are made well and price them so they stay affordable. The price you see is the price you pay.",
            ],
            [
              "02",
              `${settings.deliveryCity} delivery`,
              `We deliver across ${settings.deliveryCity} and call you to confirm your order before dispatch.`,
            ],
            [
              "03",
              "Real support",
              "Message us on WhatsApp for help choosing a product or checking an order.",
            ],
          ].map(([n, t, p]) => (
            <div key={n}>
              <h3>{t}</h3>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="closing-line page-width">
        <span>Ready to order?</span>
        <Link href="/products">
          Shop now <ArrowUpRight size={18} />
        </Link>
      </div>
    </StoreShell>
  );
}
