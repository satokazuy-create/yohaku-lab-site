"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import Container from "./Container";
import { useDialogFocus } from "./useDialogFocus";

const NAV_ITEMS: { href: string; label: string; key?: string }[] = [
  { href: "/yohaku-toha", label: "余白とは", key: "yohaku-toha" },
  { href: "/#audiences", label: "できること", key: "audiences" },
  { href: "/#content", label: "コンテンツ", key: "content" },
  { href: "/product", label: "プロダクト", key: "product" },
  { href: "/results", label: "実績", key: "results" },
  { href: "/profile", label: "プロフィール", key: "profile" },
];

const ACTIVE_MAP: Record<string, string> = {
  "/yohaku-toha": "yohaku-toha",
  "/profile": "profile",
  "/kokoro-care": "audiences",
  "/supporter": "audiences",
  "/corporate": "audiences",
  "/community": "audiences",
  "/product": "product",
  "/results": "results",
};

export default function Header() {
  const pathname = usePathname();
  const activeKey =
    ACTIVE_MAP[pathname] ?? (pathname.startsWith("/column") ? "content" : undefined);
  const [menuOpen, setMenuOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeMenu = () => setMenuOpen(false);
  useDialogFocus(menuOpen, sheetRef, closeMenu);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-bg/88 backdrop-blur-md">
        <Container className="flex items-center justify-between gap-6 py-5">
          <Link
            href="/"
            className="-my-2 shrink-0 py-2"
          >
            <Image
              src="/images/logo-lockup.png"
              alt="YOHAKU Lab"
              width={619}
              height={96}
              priority
              className="h-7 w-auto"
            />
          </Link>
          <nav className="hidden gap-6 whitespace-nowrap text-[13.5px] tracking-[0.02em] text-ink-soft nav:flex">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={
                  item.key && activeKey === item.key
                    ? "border-b border-accent pb-0.5 text-ink"
                    : "transition-colors duration-300 hover:text-ink"
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              className="inline-flex min-h-11 items-center rounded-pill border border-border px-5 text-xs tracking-[0.2em] text-ink-soft transition-colors duration-300 hover:border-ink hover:text-ink nav:hidden"
            >
              MENU
            </button>
            <Link
              href="/contact"
              className="hidden min-h-11 items-center whitespace-nowrap rounded-pill border border-ink px-[22px] text-[13px] transition-colors duration-300 hover:bg-ink hover:text-surface mob:inline-flex"
            >
              お問い合わせ
            </Link>
          </div>
        </Container>
      </header>

      {menuOpen && (
        <div
          ref={sheetRef}
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="メニュー"
          className="yh-fade-in fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-bg nav:hidden"
        >
          <Container className="flex w-full items-center justify-between gap-6 py-5">
            <Image
              src="/images/logo-lockup.png"
              alt="YOHAKU Lab"
              width={619}
              height={96}
              className="h-7 w-auto"
            />
            <button
              type="button"
              onClick={closeMenu}
              className="inline-flex min-h-11 items-center rounded-pill border border-border px-5 text-xs tracking-[0.2em] text-ink-soft transition-colors duration-300 hover:border-ink hover:text-ink"
            >
              CLOSE
            </button>
          </Container>
          <nav className="flex flex-1 flex-col items-center justify-center gap-2 px-5 py-10">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={closeMenu}
                aria-current={item.key && activeKey === item.key ? "page" : undefined}
                className="flex min-h-12 items-center px-4 font-serif text-[19px] tracking-[0.08em] text-ink-soft transition-colors duration-300 hover:text-ink"
              >
                <span
                  className={
                    item.key && activeKey === item.key ? "border-b border-accent pb-0.5 text-ink" : ""
                  }
                >
                  {item.label}
                </span>
              </Link>
            ))}
            <Link
              href="/contact"
              onClick={closeMenu}
              className="mt-8 inline-flex min-h-11 items-center whitespace-nowrap rounded-pill border border-ink px-8 text-[13px] transition-colors duration-300 hover:bg-ink hover:text-surface"
            >
              お問い合わせ
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}
