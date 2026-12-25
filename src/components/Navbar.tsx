"use client";

import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { QrCode, Sun, Moon, Globe, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";

export function Navbar() {
  const { theme, toggleTheme, lang, toggleLang, t, user, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-40 border-b border-line backdrop-blur-md"
      style={{ background: "var(--nav-bg)" }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-accent-text shadow-sm">
            <QrCode className="h-5 w-5" />
          </span>
          <span className="text-lg font-extrabold">
            QrCode<span className="text-accent">Qu</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link href="/#studio" className="text-muted transition hover:text-accent">
            {t.nav.generator}
          </Link>
          <Link href="/#features" className="text-muted transition hover:text-accent">
            {t.nav.features}
          </Link>
          <Link href="/#faq" className="text-muted transition hover:text-accent">
            {t.nav.faq}
          </Link>
          {user && (
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 font-semibold text-accent transition hover:opacity-85"
            >
              <LayoutDashboard className="h-4 w-4" />
              {t.nav.dashboard}
            </Link>
          )}
        </nav>

        {/* Right Controls */}
        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={toggleLang}
            className="btn-outline flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono font-semibold"
            title="Switch Language"
          >
            <Globe className="h-3.5 w-3.5 text-accent" />
            {lang.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="btn-outline flex h-8 w-8 items-center justify-center"
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-300" />
            ) : (
              <Moon className="h-4 w-4 text-slate-700" />
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-2 pl-1">
              <span className="text-xs font-mono text-muted">{user.name}</span>
              <button
                type="button"
                onClick={logout}
                className="btn-outline flex items-center gap-1 px-3 py-1.5 text-xs font-semibold"
              >
                <LogOut className="h-3.5 w-3.5" />
                {t.nav.logout}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 pl-1">
              <Link href="/login" className="btn-outline px-3 py-1.5 text-xs font-semibold">
                {t.nav.login}
              </Link>
              <Link href="/register" className="btn-primary px-3.5 py-1.5 text-xs">
                {t.nav.register}
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="btn-outline flex h-9 w-9 items-center justify-center md:hidden"
          aria-label="Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-line px-4 py-4 md:hidden" style={{ background: "var(--card-solid)" }}>
          <div className="flex flex-col gap-3 text-sm">
            <Link href="/#studio" onClick={() => setMobileOpen(false)} className="text-muted hover:text-accent">
              {t.nav.generator}
            </Link>
            <Link href="/#features" onClick={() => setMobileOpen(false)} className="text-muted hover:text-accent">
              {t.nav.features}
            </Link>
            <Link href="/#faq" onClick={() => setMobileOpen(false)} className="text-muted hover:text-accent">
              {t.nav.faq}
            </Link>
            {user && (
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="font-semibold text-accent"
              >
                {t.nav.dashboard}
              </Link>
            )}
            <div className="flex items-center gap-2 pt-2 border-t border-line">
              <button
                type="button"
                onClick={toggleLang}
                className="btn-outline px-3 py-1.5 text-xs font-mono"
              >
                {lang.toUpperCase()}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="btn-outline px-3 py-1.5 text-xs"
              >
                {theme === "dark" ? "Light" : "Dark"}
              </button>
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="btn-outline ml-auto px-3 py-1.5 text-xs"
                >
                  {t.nav.logout}
                </button>
              ) : (
                <div className="ml-auto flex gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-outline px-3 py-1.5 text-xs"
                  >
                    {t.nav.login}
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary px-3 py-1.5 text-xs"
                  >
                    {t.nav.register}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
