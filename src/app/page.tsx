"use client";

import { useApp } from "@/context/AppContext";
import { QrStudio } from "@/components/QrStudio";
import { Zap, Palette, BarChart3, FileDown, Sparkles } from "lucide-react";

export default function HomePage() {
  const { t } = useApp();

  const featureIcons = [Zap, Palette, BarChart3, FileDown];

  return (
    <div className="pb-12">
      {/* Hero */}
      <section className="mx-auto max-w-4xl px-4 pt-12 pb-6 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 font-mono text-xs font-semibold text-accent">
          <Sparkles className="h-3.5 w-3.5" />
          {t.hero.badge}
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{t.hero.title}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          {t.hero.subtitle}
        </p>
      </section>

      {/* Interactive QR Studio */}
      <QrStudio />

      {/* Features Section */}
      <section id="features" className="mx-auto mt-20 max-w-6xl px-4">
        <div className="mb-8 text-center">
          <p className="font-mono text-xs font-semibold text-accent">{t.features.tag}</p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{t.features.title}</h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {t.features.items.map((item, idx) => {
            const Icon = featureIcons[idx % featureIcons.length];
            return (
              <div key={item.title} className="glass-card p-5 transition hover:border-accent/50">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-accent">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="mx-auto mt-20 max-w-3xl px-4">
        <div className="mb-8 text-center">
          <p className="font-mono text-xs font-semibold text-accent">{t.faq.tag}</p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{t.faq.title}</h2>
        </div>

        <div className="space-y-4">
          {t.faq.items.map((item) => (
            <div key={item.q} className="glass-card p-5">
              <h3 className="text-sm font-bold sm:text-base">{item.q}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
