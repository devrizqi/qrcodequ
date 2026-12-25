"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type QRCodeStyling from "qr-code-styling";
import { useApp } from "@/context/AppContext";
import { ArrowLeft, Copy, Check, Download, Save } from "lucide-react";
import { defaultQrStyle, QrStyleConfig } from "@/lib/qr-style";
import { exportQrCode } from "@/lib/qr-export";

interface QrDetail {
  id: string;
  name: string;
  slug: string;
  type: string;
  targetUrl: string;
  styleJson: Partial<QrStyleConfig>;
  isActive: boolean;
  scanCount: number;
}

interface AnalyticsData {
  byDate: { date: string; count: number }[];
  byDevice: { name: string; count: number }[];
  byOs: { name: string; count: number }[];
  byBrowser: { name: string; count: number }[];
}

export default function QrDetailPage() {
  const { t, user, authLoading } = useApp();
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [qr, setQr] = useState<QrDetail | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [targetUrl, setTargetUrl] = useState("");
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  const qrContainerRef = useRef<HTMLDivElement | null>(null);
  const qrInstanceRef = useRef<QRCodeStyling | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user || !params.id) return;
    fetch(`/api/qr/${params.id}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.qrCode) {
          setQr(data.qrCode);
          setAnalytics(data.analytics);
          setTargetUrl(data.qrCode.targetUrl);
          setName(data.qrCode.name);
        }
      })
      .finally(() => setLoading(false));
  }, [user, params.id]);

  const mergedStyle: QrStyleConfig = {
    ...defaultQrStyle,
    ...(qr?.styleJson ?? {}),
  };

  useEffect(() => {
    if (!qr) return;
    let cancelled = false;
    const shortUrl = `${window.location.origin}/r/${qr.slug}`;

    async function render() {
      const { default: QRCodeStylingCtor } = await import("qr-code-styling");
      if (cancelled || !qrContainerRef.current) return;

      const instance = new QRCodeStylingCtor({
        width: 200,
        height: 200,
        type: "svg",
        data: shortUrl,
        image: mergedStyle.logoDataUrl ?? undefined,
        dotsOptions: {
          type: mergedStyle.dotStyle,
          color: mergedStyle.fgColor,
        },
        backgroundOptions: {
          color: mergedStyle.bgColor,
        },
        cornersSquareOptions: {
          type: mergedStyle.cornerSquareStyle,
          color: mergedStyle.fgColor,
        },
        cornersDotOptions: {
          type: mergedStyle.cornerDotStyle,
          color: mergedStyle.fgColor,
        },
        qrOptions: { errorCorrectionLevel: "H" },
      });

      qrInstanceRef.current = instance;
      qrContainerRef.current.innerHTML = "";
      instance.append(qrContainerRef.current);
    }

    render();
    return () => {
      cancelled = true;
    };
  }, [qr]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qr) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/qr/${qr.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, targetUrl }),
      });
      if (res.ok) {
        const data = await res.json();
        setQr(data.qrCode);
      }
    } finally {
      setSaving(false);
    }
  };

  const copyShortlink = () => {
    if (!qr) return;
    navigator.clipboard.writeText(`${window.location.origin}/r/${qr.slug}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (loading || authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center font-mono text-sm text-muted">
        Loading...
      </div>
    );
  }

  if (!qr) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center">
        <p className="text-muted">QR Code not found.</p>
        <Link href="/dashboard" className="btn-primary mt-4 inline-block px-4 py-2 text-sm">
          {t.dashboard.back}
        </Link>
      </div>
    );
  }

  const maxDaily = Math.max(1, ...(analytics?.byDate.map((d) => d.count) ?? [1]));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link
        href="/dashboard"
        className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" />
        {t.dashboard.back}
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Edit & Shortlink */}
        <div className="space-y-6 lg:col-span-7">
          <div className="glass-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h1 className="text-xl font-extrabold">{qr.name}</h1>
              <span className="rounded-full bg-accent/15 px-3 py-1 font-mono text-xs font-bold text-accent">
                {qr.scanCount} {t.dashboard.scans}
              </span>
            </div>

            <div className="mb-5 flex items-center justify-between rounded-xl border border-line bg-surface-sub px-3.5 py-2.5">
              <span className="font-mono text-xs text-accent truncate">
                {typeof window !== "undefined" ? `${window.location.origin}/r/${qr.slug}` : `/r/${qr.slug}`}
              </span>
              <button
                type="button"
                onClick={copyShortlink}
                className="btn-outline ml-2 flex items-center gap-1 px-2.5 py-1 text-xs"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? t.dashboard.copied : t.dashboard.copyLink}
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-muted">
                  {t.studio.qrName}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-muted">
                  {t.dashboard.editTarget}
                </label>
                <input
                  type="text"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  className="input-field font-mono text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="btn-primary flex items-center gap-2 px-4 py-2 text-xs"
              >
                <Save className="h-4 w-4" />
                {saving ? "..." : t.dashboard.save}
              </button>
            </form>
          </div>

          {/* Analytics: Daily Bar Chart */}
          <div className="glass-card p-6">
            <h2 className="mb-4 text-sm font-bold">{t.dashboard.dailyScans}</h2>
            {analytics && analytics.byDate.length > 0 ? (
              <div className="flex h-36 items-end gap-2 border-b border-line pb-2">
                {analytics.byDate.map((d) => (
                  <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
                    <div
                      className="w-full max-w-[28px] rounded-t bg-accent/80 transition-all"
                      style={{ height: `${Math.max(8, (d.count / maxDaily) * 100)}%` }}
                      title={`${d.date}: ${d.count}`}
                    />
                    <span className="font-mono text-[10px] text-muted">{d.date.slice(5)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted">Belum ada data scan dalam 30 hari terakhir.</p>
            )}
          </div>

          {/* Breakdowns */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { title: t.dashboard.devices, rows: analytics?.byDevice ?? [] },
              { title: t.dashboard.os, rows: analytics?.byOs ?? [] },
              { title: t.dashboard.browsers, rows: analytics?.byBrowser ?? [] },
            ].map((box) => (
              <div key={box.title} className="glass-card p-4">
                <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">
                  {box.title}
                </h3>
                {box.rows.length === 0 ? (
                  <p className="text-xs text-muted">-</p>
                ) : (
                  <ul className="space-y-1.5 text-xs">
                    {box.rows.map((r) => (
                      <li key={r.name} className="flex items-center justify-between">
                        <span className="truncate">{r.name}</span>
                        <span className="font-mono font-bold text-accent">{r.count}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right: QR Preview & Export */}
        <div className="lg:col-span-5">
          <div className="glass-card flex flex-col items-center p-6">
            <div
              className="overflow-hidden rounded-2xl shadow-lg"
              style={{
                background: mergedStyle.bgColor,
                border: mergedStyle.frameEnabled
                  ? `4px solid ${mergedStyle.frameColor}`
                  : "1px solid var(--line)",
              }}
            >
              <div className="p-4">
                <div ref={qrContainerRef} className="flex items-center justify-center" />
              </div>
              {mergedStyle.frameEnabled && (
                <div
                  className="py-2 text-center text-sm font-extrabold text-white"
                  style={{ background: mergedStyle.frameColor }}
                >
                  {(mergedStyle.frameText || "SCAN ME").toUpperCase()}
                </div>
              )}
            </div>

            <div className="mt-5 grid w-full grid-cols-3 gap-2">
              {(["png", "svg", "pdf"] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() =>
                    qrInstanceRef.current &&
                    exportQrCode(qrInstanceRef.current, mergedStyle, fmt, `qrcodequ-${qr.slug}`)
                  }
                  className="btn-outline flex items-center justify-center gap-1.5 py-2 text-xs font-semibold uppercase"
                >
                  <Download className="h-3.5 w-3.5 text-accent" />
                  {fmt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
