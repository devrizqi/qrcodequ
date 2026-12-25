export type QrType = "url" | "wifi" | "vcard" | "whatsapp" | "email" | "text" | "social";

export type SocialPlatform =
  | "instagram"
  | "tiktok"
  | "youtube"
  | "x"
  | "linkedin"
  | "github"
  | "facebook";

export interface QrPayload {
  // URL
  url: string;
  // Wi-Fi
  wifiSsid: string;
  wifiPassword: string;
  wifiEncryption: "WPA" | "WEP" | "nopass";
  wifiHidden: boolean;
  // vCard
  vcardFirstName: string;
  vcardLastName: string;
  vcardPhone: string;
  vcardEmail: string;
  vcardCompany: string;
  vcardTitle: string;
  vcardWebsite: string;
  // WhatsApp
  waPhone: string;
  waMessage: string;
  // Email
  emailTo: string;
  emailSubject: string;
  emailBody: string;
  // Text
  textContent: string;
  // Social
  socialPlatform: SocialPlatform;
  socialHandle: string;
}

export const defaultPayload: QrPayload = {
  url: "https://qrcodequ.com",
  wifiSsid: "",
  wifiPassword: "",
  wifiEncryption: "WPA",
  wifiHidden: false,
  vcardFirstName: "",
  vcardLastName: "",
  vcardPhone: "",
  vcardEmail: "",
  vcardCompany: "",
  vcardTitle: "",
  vcardWebsite: "",
  waPhone: "",
  waMessage: "",
  emailTo: "",
  emailSubject: "",
  emailBody: "",
  textContent: "",
  socialPlatform: "instagram",
  socialHandle: "",
};

const SOCIAL_BASE_URLS: Record<SocialPlatform, string> = {
  instagram: "https://instagram.com/",
  tiktok: "https://tiktok.com/@",
  youtube: "https://youtube.com/@",
  x: "https://x.com/",
  linkedin: "https://linkedin.com/in/",
  github: "https://github.com/",
  facebook: "https://facebook.com/",
};

export function buildQrString(type: QrType, p: QrPayload): string {
  switch (type) {
    case "url": {
      const raw = p.url.trim();
      if (!raw) return "https://qrcodequ.com";
      return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    }
    case "wifi": {
      const ssid = p.wifiSsid.replace(/([\\;,:"])/g, "\\$1");
      const pass = p.wifiPassword.replace(/([\\;,:"])/g, "\\$1");
      return `WIFI:T:${p.wifiEncryption};S:${ssid};P:${pass};H:${p.wifiHidden ? "true" : "false"};;`;
    }
    case "vcard": {
      const fn = `${p.vcardFirstName} ${p.vcardLastName}`.trim() || "Contact";
      const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${p.vcardLastName};${p.vcardFirstName};;;`,
        `FN:${fn}`,
      ];
      if (p.vcardCompany) lines.push(`ORG:${p.vcardCompany}`);
      if (p.vcardTitle) lines.push(`TITLE:${p.vcardTitle}`);
      if (p.vcardPhone) lines.push(`TEL;TYPE=CELL:${p.vcardPhone}`);
      if (p.vcardEmail) lines.push(`EMAIL:${p.vcardEmail}`);
      if (p.vcardWebsite) lines.push(`URL:${p.vcardWebsite}`);
      lines.push("END:VCARD");
      return lines.join("\n");
    }
    case "whatsapp": {
      const cleanPhone = p.waPhone.replace(/[^\d]/g, "");
      const msg = p.waMessage ? `?text=${encodeURIComponent(p.waMessage)}` : "";
      return `https://wa.me/${cleanPhone || "628123456789"}${msg}`;
    }
    case "email": {
      const params = new URLSearchParams();
      if (p.emailSubject) params.set("subject", p.emailSubject);
      if (p.emailBody) params.set("body", p.emailBody);
      const q = params.toString();
      return `mailto:${p.emailTo.trim()}${q ? `?${q}` : ""}`;
    }
    case "text":
      return p.textContent.trim() || "Hello from QrCodeQu!";
    case "social": {
      const handle = p.socialHandle.trim().replace(/^@/, "");
      if (!handle) return SOCIAL_BASE_URLS[p.socialPlatform];
      if (/^https?:\/\//i.test(handle)) return handle;
      return `${SOCIAL_BASE_URLS[p.socialPlatform]}${handle}`;
    }
  }
}
