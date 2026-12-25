import type { DotType, CornerSquareType, CornerDotType } from "qr-code-styling";

export interface QrStyleConfig {
  fgColor: string;
  bgColor: string;
  useGradient: boolean;
  gradientColor: string;
  dotStyle: DotType;
  cornerSquareStyle: CornerSquareType;
  cornerDotStyle: CornerDotType;
  logoDataUrl: string | null;
  frameEnabled: boolean;
  frameText: string;
  frameColor: string;
}

export const defaultQrStyle: QrStyleConfig = {
  fgColor: "#0f172a",
  bgColor: "#ffffff",
  useGradient: false,
  gradientColor: "#16a34a",
  dotStyle: "rounded",
  cornerSquareStyle: "extra-rounded",
  cornerDotStyle: "dot",
  logoDataUrl: null,
  frameEnabled: true,
  frameText: "SCAN ME",
  frameColor: "#16a34a",
};

export const DOT_STYLES: { value: DotType; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "dots", label: "Dots" },
  { value: "rounded", label: "Rounded" },
  { value: "extra-rounded", label: "Extra Rounded" },
  { value: "classy", label: "Classy" },
  { value: "classy-rounded", label: "Classy Rounded" },
];

export const CORNER_STYLES: { value: CornerSquareType; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "dot", label: "Circle" },
  { value: "extra-rounded", label: "Rounded" },
];

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const PRESET_LOGOS: { id: string; label: string; dataUrl: string }[] = [
  {
    id: "link",
    label: "Link",
    dataUrl: svgToDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0f172a"/><path d="M26 38a10 10 0 0 1 0-14l6-6a10 10 0 0 1 14 14l-3 3" fill="none" stroke="#5fd38a" stroke-width="5" stroke-linecap="round"/><path d="M38 26a10 10 0 0 1 0 14l-6 6a10 10 0 0 1-14-14l3-3" fill="none" stroke="#5fd38a" stroke-width="5" stroke-linecap="round"/></svg>`
    ),
  },
  {
    id: "wifi",
    label: "Wi-Fi",
    dataUrl: svgToDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0f172a"/><path d="M14 26c10-9 26-9 36 0M21 34c6-5.5 16-5.5 22 0M28 42c2.5-2 5.5-2 8 0" fill="none" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round"/><circle cx="32" cy="48" r="3" fill="#38bdf8"/></svg>`
    ),
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    dataUrl: svgToDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#16a34a"/><path d="M32 14c-9.9 0-18 7.8-18 17.5 0 3.3.9 6.4 2.6 9.1L14 50l9.7-2.5c2.5 1.3 5.3 2 8.3 2 9.9 0 18-7.8 18-17.5S41.9 14 32 14zm8.5 24.4c-.4 1.1-2.1 2-3 2.1-.8.1-1.8.2-2.9-.2-.7-.2-1.6-.5-2.7-1-4.8-2.1-7.9-6.9-8.1-7.2-.2-.3-1.9-2.5-1.9-4.8s1.2-3.4 1.6-3.9c.4-.5.9-.6 1.2-.6h.9c.3 0 .7-.1 1.1.8.4 1 1.4 3.4 1.5 3.6.1.3.2.6 0 1-.2.3-.3.6-.6.9-.3.3-.6.7-.8.9-.3.3-.6.6-.2 1.2.3.6 1.4 2.4 3.1 3.9 2.1 1.9 3.9 2.5 4.5 2.8.6.3 1 .2 1.3-.1.4-.4 1.5-1.7 1.9-2.3.4-.6.8-.5 1.3-.3.6.2 3.5 1.6 4.1 1.9.6.3 1 .4 1.1.7.2.3.2 1.5-.2 2.6z" fill="#ffffff"/></svg>`
    ),
  },
  {
    id: "vcard",
    label: "Contact",
    dataUrl: svgToDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1e293b"/><circle cx="32" cy="24" r="8" fill="#5fd38a"/><path d="M18 48c0-7.7 6.3-13 14-13s14 5.3 14 13" fill="#5fd38a"/></svg>`
    ),
  },
];
