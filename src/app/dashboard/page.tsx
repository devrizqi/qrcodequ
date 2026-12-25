"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { BarChart3, Copy, Check, Trash2, Power, ExternalLink } from "lucide-react";

interface QrListItem {
  id: string;
  name: string;
  slug: string;
  type: string;
  targetUrl: string;
  isActive: boolean;
  scanCount: number;
  createdAt: string;
}

export default function DashboardPage() {
  const { t, user, authLoading } = useApp();
  const router = useRouter();
  const [items, setItems] = useState<QrListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/qr", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => setItems(data.qrCodes ?? []))
      .finally(() => setLoading(false));
  }, [user]);

  const copyShortlink = (id: string, slug: string) => {
    const url = `${window.location.origin}/r/${slug}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const toggleActive = async (item: QrListItem) => {
    const res = await fetch(`/api/qr/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !item.isActive }),
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, isActive: !q.isActive } : q))
      );
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/qr/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((q) => q.id !== id));
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center font-mono text-sm text-muted">
        Loading...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{t.dashboard.title}</h1>
          <p className="mt-1 text-sm text-muted">{t.dashboard.subtitle}</p>
        </div>
        <Link href="/#studio" className="btn-primary px-4 py-2 text-sm">
          {t.dashboard.createNew}
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="glass-card p-10 text-center">
          <p className="text-sm text-muted">{t.dashboard.empty}</p>
          <Link href="/#studio" className="btn-primary mt-4 inline-block px-5 py-2 text-sm">
            {t.dashboard.createNew}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="glass-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-bold text-base truncate">{item.name}</span>
                  <span className="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] uppercase text-muted">
                    {item.type}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      item.isActive
                        ? "bg-accent/15 text-accent"
                        : "bg-rose-500/15 text-rose-400"
                    }`}
                  >
                    {item.isActive ? t.dashboard.active : t.dashboard.inactive}
                  </span>
                </div>
                <p className="font-mono text-xs text-accent">/r/{item.slug}</p>
                <p className="truncate text-xs text-muted">{item.targetUrl}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="mr-2 rounded-lg border border-line bg-surface-sub px-3 py-1.5 text-center">
                  <span className="block font-mono text-sm font-bold text-accent">
                    {item.scanCount}
                  </span>
                  <span className="block text-[10px] text-muted">{t.dashboard.scans}</span>
                </div>

                <button
                  type="button"
                  onClick={() => copyShortlink(item.id, item.slug)}
                  className="btn-outline flex items-center gap-1.5 px-3 py-2 text-xs"
                >
                  {copiedId === item.id ? (
                    <Check className="h-3.5 w-3.5 text-accent" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedId === item.id ? t.dashboard.copied : t.dashboard.copyLink}
                </button>

                <button
                  type="button"
                  onClick={() => toggleActive(item)}
                  className="btn-outline p-2 text-xs"
                  title="Toggle Active"
                >
                  <Power
                    className={`h-4 w-4 ${item.isActive ? "text-accent" : "text-rose-400"}`}
                  />
                </button>

                <Link
                  href={`/dashboard/${item.id}`}
                  className="btn-primary flex items-center gap-1.5 px-3.5 py-2 text-xs"
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  {t.dashboard.analytics}
                </Link>

                <a
                  href={`/r/${item.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline p-2 text-xs"
                  title="Test Redirect"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>

                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="btn-outline p-2 text-xs text-rose-400"
                  title={t.dashboard.delete}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
