"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type QRCodeStyling from "qr-code-styling";
import {
  Link2,
  Wifi,
  Contact,
  MessageCircle,
  Mail,
  FileText,
  Share2,
  Download,
  Sparkles,
  Upload,
  Trash2,
  Lock,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  QrType,
  QrPayload,
  defaultPayload,
  buildQrString,
  SocialPlatform,
} from "@/lib/qr-payload";
import {
  QrStyleConfig,
  defaultQrStyle,
  DOT_STYLES,
  CORNER_STYLES,
  PRESET_LOGOS,
} from "@/lib/qr-style";
import { exportQrCode } from "@/lib/qr-export";

const QR_TYPE_META: { id: QrType; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "url", icon: Link2 },
  { id: "wifi", icon: Wifi },
  { id: "vcard", icon: Contact },
  { id: "whatsapp", icon: MessageCircle },
  { id: "email", icon: Mail },
  { id: "text", icon: FileText },
  { id: "social", icon: Share2 },
];

export function QrStudio() {
  const { t, user } = useApp();
  const router = useRouter();

  const [mode, setMode] = useState<"static" | "dynamic">("static");
  const [qrType, setQrType] = useState<QrType>("url");
  const [payload, setPayload] = useState<QrPayload>(defaultPayload);
  const [style, setStyle] = useState<QrStyleConfig>(defaultQrStyle);
  const [activeTab, setActiveTab] = useState<"content" | "design" | "logoFrame">("content");

  const [qrName, setQrName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const qrContainerRef = useRef<HTMLDivElement | null>(null);
  const qrInstanceRef = useRef<QRCodeStyling | null>(null);

  const qrDataString = useMemo(() => buildQrString(qrType, payload), [qrType, payload]);

  useEffect(() => {
    let cancelled = false;

    async function renderQr() {
      const { default: QRCodeStylingCtor } = await import("qr-code-styling");
      if (cancelled) return;

      const dotsColorOption = style.useGradient
        ? {
            gradient: {
              type: "linear" as const,
              rotation: 0.78,
              colorStops: [
                { offset: 0, color: style.fgColor },
                { offset: 1, color: style.gradientColor },
              ],
            },
          }
        : { color: style.fgColor };

      const options = {
        width: 240,
        height: 240,
        type: "svg" as const,
        data: qrDataString,
        image: style.logoDataUrl ?? undefined,
        dotsOptions: {
          type: style.dotStyle,
          ...dotsColorOption,
        },
        backgroundOptions: {
          color: style.bgColor,
        },
        cornersSquareOptions: {
          type: style.cornerSquareStyle,
          color: style.fgColor,
        },
        cornersDotOptions: {
          type: style.cornerDotStyle,
          color: style.fgColor,
        },
        imageOptions: {
          crossOrigin: "anonymous",
          margin: 6,
          imageSize: 0.34,
        },
        qrOptions: {
          errorCorrectionLevel: "H" as const,
        },
      };

      if (!qrInstanceRef.current) {
        qrInstanceRef.current = new QRCodeStylingCtor(options);
        if (qrContainerRef.current) {
          qrContainerRef.current.innerHTML = "";
          qrInstanceRef.current.append(qrContainerRef.current);
        }
      } else {
        qrInstanceRef.current.update(options);
      }
    }

    renderQr();
    return () => {
      cancelled = true;
    };
  }, [qrDataString, style]);

  const updatePayload = <K extends keyof QrPayload>(key: K, value: QrPayload[K]) => {
    setPayload((prev) => ({ ...prev, [key]: value }));
  };

  const updateStyle = <K extends keyof QrStyleConfig>(key: K, value: QrStyleConfig[K]) => {
    setStyle((prev) => ({ ...prev, [key]: value }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateStyle("logoDataUrl", reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExport = async (format: "png" | "svg" | "pdf") => {
    if (!qrInstanceRef.current) return;
    await exportQrCode(qrInstanceRef.current, style, format, `qrcodequ-${qrType}`);
  };

  const handleSaveDynamic = async () => {
    setSaveError(null);
    setSaving(true);
    try {
      const targetUrl =
        qrType === "url" || qrType === "whatsapp" || qrType === "social"
          ? qrDataString
          : qrDataString;

      const res = await fetch("/api/qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: qrName.trim() || `QR ${t.studio.types[qrType]}`,
          type: qrType,
          targetUrl,
          payloadJson: payload,
          styleJson: style,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || "Gagal menyimpan QR Dinamis.");
        return;
      }

      router.push(`/dashboard/${data.qrCode.id}`);
    } catch {
      setSaveError("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id="studio" className="mx-auto max-w-6xl px-4 py-6">
      {/* Mode Switcher */}
      <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setMode("static")}
          className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
            mode === "static"
              ? "bg-accent text-accent-text shadow-md"
              : "glass-card text-muted hover:text-text"
          }`}
        >
          {t.studio.modeStatic}
        </button>
        <button
          type="button"
          onClick={() => setMode("dynamic")}
          className={`flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
            mode === "dynamic"
              ? "bg-accent text-accent-text shadow-md"
              : "glass-card text-muted hover:text-text"
          }`}
        >
          <Sparkles className="h-4 w-4" />
          {t.studio.modeDynamic}
        </button>
      </div>

      {/* Main 2-Column Studio */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Configurator */}
        <div className="glass-card p-5 sm:p-6 lg:col-span-7">
          {mode === "dynamic" && (
            <div className="mb-5 rounded-xl border border-accent/30 bg-accent/10 p-3.5 text-xs sm:text-sm">
              <p className="text-text">{t.studio.dynamicHint}</p>
              {!user && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <Lock className="h-4 w-4 text-accent" />
                  <span className="text-muted">{t.studio.loginRequired}</span>
                  <div className="ml-auto flex gap-2">
                    <Link href="/login" className="btn-outline px-3 py-1 text-xs font-semibold">
                      {t.nav.login}
                    </Link>
                    <Link href="/register" className="btn-primary px-3 py-1 text-xs">
                      {t.nav.register}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* QR Type Pills */}
          <div className="mb-5 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-7">
            {QR_TYPE_META.map(({ id, icon: Icon }) => {
              const active = qrType === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setQrType(id)}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-medium transition ${
                    active
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-line bg-surface-sub text-muted hover:border-accent/50 hover:text-text"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="truncate max-w-full">{t.studio.types[id]}</span>
                </button>
              );
            })}
          </div>

          {/* Step Tabs */}
          <div className="mb-5 flex border-b border-line">
            {(["content", "design", "logoFrame"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`border-b-2 px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                  activeTab === tab
                    ? "border-accent text-accent"
                    : "border-transparent text-muted hover:text-text"
                }`}
              >
                {t.studio.tabs[tab]}
              </button>
            ))}
          </div>

          {/* Tab 1: Content */}
          {activeTab === "content" && (
            <div className="space-y-4">
              {mode === "dynamic" && user && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.studio.qrName}
                  </label>
                  <input
                    type="text"
                    value={qrName}
                    onChange={(e) => setQrName(e.target.value)}
                    placeholder={t.studio.qrNamePlaceholder}
                    className="input-field"
                  />
                </div>
              )}

              {qrType === "url" && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    Website URL
                  </label>
                  <input
                    type="url"
                    value={payload.url}
                    onChange={(e) => updatePayload("url", e.target.value)}
                    placeholder="https://example.com"
                    className="input-field"
                  />
                </div>
              )}

              {qrType === "wifi" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-muted">
                      Network Name (SSID)
                    </label>
                    <input
                      type="text"
                      value={payload.wifiSsid}
                      onChange={(e) => updatePayload("wifiSsid", e.target.value)}
                      placeholder="MyWiFi_5G"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-muted">
                      Password
                    </label>
                    <input
                      type="text"
                      value={payload.wifiPassword}
                      onChange={(e) => updatePayload("wifiPassword", e.target.value)}
                      placeholder="********"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-muted">
                      Encryption
                    </label>
                    <select
                      value={payload.wifiEncryption}
                      onChange={(e) =>
                        updatePayload("wifiEncryption", e.target.value as "WPA" | "WEP" | "nopass")
                      }
                      className="input-field"
                    >
                      <option value="WPA">WPA / WPA2 / WPA3</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">No Password</option>
                    </select>
                  </div>
                  <label className="flex items-center gap-2 self-end pb-2 text-sm text-muted">
                    <input
                      type="checkbox"
                      checked={payload.wifiHidden}
                      onChange={(e) => updatePayload("wifiHidden", e.target.checked)}
                      className="h-4 w-4 accent-accent"
                    />
                    Hidden Network
                  </label>
                </div>
              )}

              {qrType === "vcard" && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={payload.vcardFirstName}
                    onChange={(e) => updatePayload("vcardFirstName", e.target.value)}
                    placeholder="First Name"
                    className="input-field"
                  />
                  <input
                    type="text"
                    value={payload.vcardLastName}
                    onChange={(e) => updatePayload("vcardLastName", e.target.value)}
                    placeholder="Last Name"
                    className="input-field"
                  />
                  <input
                    type="tel"
                    value={payload.vcardPhone}
                    onChange={(e) => updatePayload("vcardPhone", e.target.value)}
                    placeholder="Phone (+628...)"
                    className="input-field"
                  />
                  <input
                    type="email"
                    value={payload.vcardEmail}
                    onChange={(e) => updatePayload("vcardEmail", e.target.value)}
                    placeholder="Email"
                    className="input-field"
                  />
                  <input
                    type="text"
                    value={payload.vcardCompany}
                    onChange={(e) => updatePayload("vcardCompany", e.target.value)}
                    placeholder="Company"
                    className="input-field"
                  />
                  <input
                    type="text"
                    value={payload.vcardTitle}
                    onChange={(e) => updatePayload("vcardTitle", e.target.value)}
                    placeholder="Job Title"
                    className="input-field"
                  />
                  <input
                    type="url"
                    value={payload.vcardWebsite}
                    onChange={(e) => updatePayload("vcardWebsite", e.target.value)}
                    placeholder="Website (https://...)"
                    className="input-field sm:col-span-2"
                  />
                </div>
              )}

              {qrType === "whatsapp" && (
                <div className="space-y-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-muted">
                      WhatsApp Number (with country code)
                    </label>
                    <input
                      type="tel"
                      value={payload.waPhone}
                      onChange={(e) => updatePayload("waPhone", e.target.value)}
                      placeholder="6281234567890"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-muted">
                      Pre-filled Message
                    </label>
                    <textarea
                      rows={3}
                      value={payload.waMessage}
                      onChange={(e) => updatePayload("waMessage", e.target.value)}
                      placeholder="Halo, saya ingin bertanya tentang..."
                      className="input-field"
                    />
                  </div>
                </div>
              )}

              {qrType === "email" && (
                <div className="space-y-3">
                  <input
                    type="email"
                    value={payload.emailTo}
                    onChange={(e) => updatePayload("emailTo", e.target.value)}
                    placeholder="recipient@example.com"
                    className="input-field"
                  />
                  <input
                    type="text"
                    value={payload.emailSubject}
                    onChange={(e) => updatePayload("emailSubject", e.target.value)}
                    placeholder="Email Subject"
                    className="input-field"
                  />
                  <textarea
                    rows={3}
                    value={payload.emailBody}
                    onChange={(e) => updatePayload("emailBody", e.target.value)}
                    placeholder="Email Body..."
                    className="input-field"
                  />
                </div>
              )}

              {qrType === "text" && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    Plain Text
                  </label>
                  <textarea
                    rows={4}
                    value={payload.textContent}
                    onChange={(e) => updatePayload("textContent", e.target.value)}
                    placeholder="Tulis teks atau catatan apa saja di sini..."
                    className="input-field"
                  />
                </div>
              )}

              {qrType === "social" && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-muted">
                      Platform
                    </label>
                    <select
                      value={payload.socialPlatform}
                      onChange={(e) =>
                        updatePayload("socialPlatform", e.target.value as SocialPlatform)
                      }
                      className="input-field"
                    >
                      <option value="instagram">Instagram</option>
                      <option value="tiktok">TikTok</option>
                      <option value="youtube">YouTube</option>
                      <option value="x">X (Twitter)</option>
                      <option value="linkedin">LinkedIn</option>
                      <option value="github">GitHub</option>
                      <option value="facebook">Facebook</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-muted">
                      Username / Full URL
                    </label>
                    <input
                      type="text"
                      value={payload.socialHandle}
                      onChange={(e) => updatePayload("socialHandle", e.target.value)}
                      placeholder="@username"
                      className="input-field"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Design */}
          {activeTab === "design" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.design.fgColor}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={style.fgColor}
                      onChange={(e) => updateStyle("fgColor", e.target.value)}
                      className="h-10 w-12 cursor-pointer rounded border border-line bg-transparent"
                    />
                    <input
                      type="text"
                      value={style.fgColor}
                      onChange={(e) => updateStyle("fgColor", e.target.value)}
                      className="input-field font-mono text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.design.bgColor}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={style.bgColor}
                      onChange={(e) => updateStyle("bgColor", e.target.value)}
                      className="h-10 w-12 cursor-pointer rounded border border-line bg-transparent"
                    />
                    <input
                      type="text"
                      value={style.bgColor}
                      onChange={(e) => updateStyle("bgColor", e.target.value)}
                      className="input-field font-mono text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={style.useGradient}
                    onChange={(e) => updateStyle("useGradient", e.target.checked)}
                    className="h-4 w-4 accent-accent"
                  />
                  {t.design.useGradient}
                </label>
                {style.useGradient && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted">{t.design.gradientColor}:</span>
                    <input
                      type="color"
                      value={style.gradientColor}
                      onChange={(e) => updateStyle("gradientColor", e.target.value)}
                      className="h-8 w-10 cursor-pointer rounded border border-line bg-transparent"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.design.dotStyle}
                  </label>
                  <select
                    value={style.dotStyle}
                    onChange={(e) => updateStyle("dotStyle", e.target.value as QrStyleConfig["dotStyle"])}
                    className="input-field"
                  >
                    {DOT_STYLES.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-muted">
                    {t.design.cornerStyle}
                  </label>
                  <select
                    value={style.cornerSquareStyle}
                    onChange={(e) =>
                      updateStyle(
                        "cornerSquareStyle",
                        e.target.value as QrStyleConfig["cornerSquareStyle"]
                      )
                    }
                    className="input-field"
                  >
                    {CORNER_STYLES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Logo & Frame */}
          {activeTab === "logoFrame" && (
            <div className="space-y-5">
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                  {t.design.logoTitle}
                </h4>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="btn-outline flex cursor-pointer items-center gap-2 px-3.5 py-2 text-xs font-semibold">
                    <Upload className="h-4 w-4 text-accent" />
                    {t.design.uploadLogo}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/svg+xml,image/webp"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                  {style.logoDataUrl && (
                    <button
                      type="button"
                      onClick={() => updateStyle("logoDataUrl", null)}
                      className="btn-outline flex items-center gap-1.5 px-3 py-2 text-xs text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {t.design.removeLogo}
                    </button>
                  )}
                </div>

                <p className="mt-3 mb-2 text-xs text-muted">{t.design.presetLogos}</p>
                <div className="flex flex-wrap gap-2">
                  {PRESET_LOGOS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => updateStyle("logoDataUrl", preset.dataUrl)}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                        style.logoDataUrl === preset.dataUrl
                          ? "border-accent bg-accent/15 text-accent"
                          : "border-line bg-surface-sub text-muted hover:text-text"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={preset.dataUrl} alt={preset.label} className="h-5 w-5 rounded" />
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-line pt-4">
                <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
                  {t.design.frameTitle}
                </h4>
                <label className="mb-3 flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={style.frameEnabled}
                    onChange={(e) => updateStyle("frameEnabled", e.target.checked)}
                    className="h-4 w-4 accent-accent"
                  />
                  {t.design.enableFrame}
                </label>

                {style.frameEnabled && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-muted">{t.design.frameText}</label>
                      <input
                        type="text"
                        maxLength={22}
                        value={style.frameText}
                        onChange={(e) => updateStyle("frameText", e.target.value)}
                        className="input-field font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-muted">{t.design.frameColor}</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={style.frameColor}
                          onChange={(e) => updateStyle("frameColor", e.target.value)}
                          className="h-10 w-12 cursor-pointer rounded border border-line bg-transparent"
                        />
                        <input
                          type="text"
                          value={style.frameColor}
                          onChange={(e) => updateStyle("frameColor", e.target.value)}
                          className="input-field font-mono text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Sticky Live Preview & Export */}
        <div className="lg:col-span-5">
          <div className="glass-card sticky top-20 flex flex-col items-center p-6">
            <div className="mb-4 flex w-full items-center justify-between">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                {t.studio.previewTitle}
              </span>
              <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-muted">
                ECC: High
              </span>
            </div>

            {/* Framed QR Preview Box */}
            <div
              className="overflow-hidden rounded-2xl shadow-xl transition-all"
              style={{
                background: style.bgColor,
                border: style.frameEnabled ? `5px solid ${style.frameColor}` : "1px solid var(--line)",
              }}
            >
              <div className="p-4">
                <div ref={qrContainerRef} className="flex items-center justify-center" />
              </div>
              {style.frameEnabled && (
                <div
                  className="py-2.5 text-center font-sans text-base font-extrabold tracking-wide text-white"
                  style={{ background: style.frameColor }}
                >
                  {(style.frameText || t.studio.scanMeDefault).toUpperCase()}
                </div>
              )}
            </div>

            {saveError && (
              <p className="mt-3 text-center text-xs font-medium text-rose-400">{saveError}</p>
            )}

            {/* Dynamic Save CTA */}
            {mode === "dynamic" && (
              <div className="mt-5 w-full">
                {user ? (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveDynamic}
                    className="btn-primary flex w-full items-center justify-center gap-2 py-2.5 text-sm"
                  >
                    <Sparkles className="h-4 w-4" />
                    {saving ? t.studio.saving : t.studio.saveDynamic}
                  </button>
                ) : (
                  <Link
                    href="/login"
                    className="btn-primary flex w-full items-center justify-center gap-2 py-2.5 text-sm"
                  >
                    <Lock className="h-4 w-4" />
                    {t.nav.login}
                  </Link>
                )}
              </div>
            )}

            {/* Export Buttons */}
            <div className="mt-4 grid w-full grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleExport("png")}
                className="btn-outline flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold"
              >
                <Download className="h-3.5 w-3.5 text-accent" />
                PNG
              </button>
              <button
                type="button"
                onClick={() => handleExport("svg")}
                className="btn-outline flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold"
              >
                <Download className="h-3.5 w-3.5 text-accent" />
                SVG
              </button>
              <button
                type="button"
                onClick={() => handleExport("pdf")}
                className="btn-outline flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold"
              >
                <Download className="h-3.5 w-3.5 text-accent" />
                PDF
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
