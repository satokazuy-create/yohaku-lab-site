export const CATEGORIES = [
  "個人相談",
  "法人相談",
  "講演依頼",
  "メディア・コラボ",
  "カスタマーハラスメント対策のご相談",
  "その他",
] as const;

export type ContactCategory = (typeof CATEGORIES)[number];

// 受け取り先。画面(送信できなかったときの案内)とサーバーの両方で使う
export const CONTACT_EMAIL = "yohaku.rab@gmail.com";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MAX_NAME = 100;
export const MAX_EMAIL = 254;
export const MAX_MESSAGE = 5000;
