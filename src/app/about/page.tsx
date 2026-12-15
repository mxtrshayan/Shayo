"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { StoreShell } from "@/components/store-shell";
export default function About() {
  return (
    <StoreShell>
      <section className="about-intro page-width">
        <h1>About us</h1>
        <div className="about-grid">
          <p>
            We sell phone accessories and everyday gadgets: chargers, power
            banks, cables, phone covers, OTG and USB drives, card readers and
            earbuds.
          </p>
          <p>
            We deliver in Karachi. You see the price, stock and delivery cost
            before you order, and you can pay cash on delivery.
          </p>
        </div>
      </section>
      <section className="about-values page-width">
        <div className="values-grid">
          {[
            [
              "01",
              "Clear prices",
              "The price you see is the price you pay. Delivery is shown before you place your order.",
            ],
            [
              "02",
              "Karachi delivery",
              "We deliver across Karachi and call you to confirm your order before dispatch.",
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
