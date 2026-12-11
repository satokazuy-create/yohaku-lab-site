import type { Metadata } from "next";
import { Shippori_Mincho, Noto_Sans_JP } from "next/font/google";
import Header from "@/components/Header";
import "./globals.css";

const shipporiMincho = Shippori_Mincho({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-shippori-mincho",
  display: "swap",
});

const notoSansJP = Noto_Sans_JP({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-noto-sans-jp",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://yohaku-lab-site.vercel.app"),
  title: "YOHAKU Lab — 余白をデザインする研究所",
  description:
    "こころに羽を。からだに余白を。人生に彩りを。心理学×福祉×キャリア×コミュニティー×AIを組み合わせ、「余白」をデザインする研究所です。",
  openGraph: {
    siteName: "YOHAKU Lab",
    locale: "ja_JP",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${shipporiMincho.variable} ${notoSansJP.variable} h-full`}
    >
      <body className="min-h-dvh flex flex-col font-sans bg-bg text-ink">
        <Header />
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
