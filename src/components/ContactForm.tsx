"use client";

import { useEffect, useRef, useState } from "react";
import { PrimaryButtonAction } from "@/components/Buttons";
import { CATEGORIES, CONTACT_EMAIL, EMAIL_RE, MAX_MESSAGE, MAX_NAME } from "@/lib/contact";

// 入力欄はスマホで16px以上にする(16px未満だとiPhoneが自動で拡大表示するため)
const fieldClass =
  "rounded-[10px] border bg-surface px-4 py-3 text-base text-ink transition-colors duration-300 placeholder:text-ink-faint tab:text-[14px]";

const SEND_FAILED = "送信できませんでした。入力内容はそのまま残っています。";

type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;
type Status = "idle" | "submitting" | "success" | "error";

function validate(values: Record<Field, string>): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "お名前をご入力ください。";
  if (!values.email.trim()) errors.email = "メールアドレスをご入力ください。";
  else if (!EMAIL_RE.test(values.email.trim())) errors.email = "メールアドレスの形をご確認ください(例:you@example.com)。";
  if (!values.message.trim()) errors.message = "お問い合わせ内容をご入力ください。";
  return errors;
}

function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="m-0 text-[13px] leading-[1.7] text-warm-ink">
      {children}
    </p>
  );
}

export default function ContactForm() {
  const [values, setValues] = useState<Record<Field, string>>({ name: "", email: "", message: "" });
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>(CATEGORIES[0]);
  const [company, setCompany] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  function update(field: Field, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "submitting") return;

    const found = validate(values);
    setErrors(found);
    const firstInvalid = (["name", "email", "message"] as const).find((f) => found[f]);
    if (firstInvalid) {
      setStatus("idle");
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, category, company }),
      });
      setStatus(res.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="rounded-card-sm border border-border bg-surface px-6 py-10 text-center outline-none"
      >
        <p className="m-0 text-[14.5px] leading-[1.9] text-ink">
          お問い合わせいただきありがとうございます。
          <br />
          内容を確認のうえ、担当より折り返しご連絡いたします。
        </p>
      </div>
    );
  }

  const fieldProps = (field: Field) => ({
    id: field,
    name: field,
    value: values[field],
    required: true,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
    className: `${fieldClass} ${errors[field] ? "border-warm-ink" : "border-border"}`,
  });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-7" noValidate>
      <input
        type="text"
        name="company"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
        aria-hidden="true"
      />

      <div className="flex flex-col gap-2">
        <label htmlFor="name" className="text-[13px] text-ink-soft">
          お名前
        </label>
        <input
          {...fieldProps("name")}
          type="text"
          autoComplete="name"
          maxLength={MAX_NAME}
          onChange={(e) => update("name", e.target.value)}
          placeholder="山田 花子"
        />
        <FieldError id="name-error">{errors.name}</FieldError>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-[13px] text-ink-soft">
          メールアドレス
        </label>
        <input
          {...fieldProps("email")}
          type="email"
          autoComplete="email"
          onChange={(e) => update("email", e.target.value)}
          placeholder="you@example.com"
        />
        <FieldError id="email-error">{errors.email}</FieldError>
      </div>

      <fieldset className="m-0 flex min-w-0 flex-col border-0 p-0">
        <legend className="mb-2 p-0 text-[13px] text-ink-soft">ご相談内容</legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <label
              key={c}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-pill border border-border bg-surface px-4 py-2 text-[13px] text-ink-soft transition-colors duration-300 hover:border-accent has-[:checked]:border-accent has-[:checked]:bg-accent-soft has-[:checked]:text-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-accent"
            >
              <input
                type="radio"
                name="category"
                value={c}
                checked={category === c}
                onChange={() => setCategory(c)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="h-3 w-3 shrink-0 rounded-full border border-ink-faint peer-checked:border-[4px] peer-checked:border-accent"
              />
              {c}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="message" className="text-[13px] text-ink-soft">
          お問い合わせ内容
        </label>
        <textarea
          {...fieldProps("message")}
          rows={6}
          maxLength={MAX_MESSAGE}
          onChange={(e) => update("message", e.target.value)}
          placeholder="お問い合わせ内容をご記入ください"
          className={`resize-y leading-[1.8] ${fieldProps("message").className}`}
        />
        <FieldError id="message-error">{errors.message}</FieldError>
      </div>

      <div role="alert">
        {status === "error" && (
          <p className="m-0 rounded-[10px] border border-border bg-surface px-4 py-3 text-[13px] leading-[1.8] text-warm-ink">
            {SEND_FAILED}
            <br />
            時間をおいてもう一度お試しいただくか、
            <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4">
              {CONTACT_EMAIL}
            </a>
            へ直接お送りください。
          </p>
        )}
      </div>

      <PrimaryButtonAction type="submit" disabled={status === "submitting"}>
        {status === "submitting" ? "送信しています…" : "この内容で送信する"}
      </PrimaryButtonAction>
      <p className="m-0 text-center text-xs leading-[1.8] text-ink-faint">
        ご入力いただいた内容は、お問い合わせへの返信のために使います。
      </p>
    </form>
  );
}
