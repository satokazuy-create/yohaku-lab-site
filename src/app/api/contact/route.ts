import { Resend } from "resend";
import { CATEGORIES, CONTACT_EMAIL, EMAIL_RE, MAX_EMAIL, MAX_MESSAGE, MAX_NAME } from "@/lib/contact";

function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("リクエストの形式が正しくありません。", 400);
  }

  if (typeof body !== "object" || body === null) {
    return errorResponse("リクエストの形式が正しくありません。", 400);
  }

  const { name, email, category, message, company } = body as Record<string, unknown>;

  // ハニーポット: ボット向けの隠しフィールドに値が入っていたら、
  // 拒否を悟らせず成功したフリをして何もせず終わる
  if (typeof company === "string" && company.trim() !== "") {
    return Response.json({ ok: true }, { status: 200 });
  }

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof message !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !message.trim()
  ) {
    return errorResponse("お名前・メールアドレス・お問い合わせ内容をご入力ください。", 400);
  }

  if (name.length > MAX_NAME || email.length > MAX_EMAIL || message.length > MAX_MESSAGE) {
    return errorResponse("入力内容が長すぎます。", 400);
  }

  if (!EMAIL_RE.test(email.trim())) {
    return errorResponse("メールアドレスの形式が正しくありません。", 400);
  }

  if (typeof category !== "string" || !CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
    return errorResponse("ご相談内容の選択が正しくありません。", 400);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_MAIL_FROM;
  if (!apiKey || !from) {
    console.error("RESEND_API_KEY or CONTACT_MAIL_FROM is not set");
    return errorResponse("送信設定が完了していません。時間をおいて再度お試しください。", 500);
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: CONTACT_EMAIL,
      replyTo: email.trim(),
      subject: `【YOHAKU Lab お問い合わせ】${category}`,
      text: `お名前: ${name}\nメールアドレス: ${email}\nご相談内容: ${category}\n\n${message}`,
    });

    if (error) {
      console.error("Resend error", error);
      return errorResponse("送信に失敗しました。時間をおいて再度お試しください。", 502);
    }

    return Response.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("Contact form send failed", err);
    return errorResponse("送信に失敗しました。時間をおいて再度お試しください。", 500);
  }
}
