"use client";

import { QrCode, ExternalLink } from "lucide-react";

export function Footer() {
  return (
    <footer
      className="mt-20 border-t border-line py-8 text-sm text-muted backdrop-blur-md"
      style={{ background: "var(--footer-bg)" }}
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
        <div className="flex items-center gap-2 font-semibold text-text">
          <QrCode className="h-4 w-4 text-accent" />
          <span>
            QrCode<span className="text-accent">Qu</span>
          </span>
        </div>

        <p className="text-center font-mono text-xs">
          &copy; {new Date().getFullYear()} QrCodeQu &middot; Made with ❤️ by{" "}
          <span className="font-semibold text-text">Dev_Rizqi</span>
        </p>

        <a
          href="https://devrizqi.my.id"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-sub px-3 py-1.5 font-mono text-xs font-semibold text-accent transition hover:border-accent"
        >
          devrizqi.my.id
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </footer>
  );
}
