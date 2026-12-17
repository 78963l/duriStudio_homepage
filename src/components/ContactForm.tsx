"use client";

import { useRef, useState } from "react";

type FieldErrors = Record<string, string>;

const inputClass =
  "w-full rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)]/60 px-4 py-3 text-[15px] text-[color:var(--color-fg)] placeholder:text-[color:var(--color-muted)] outline-none transition focus:border-[color:var(--color-lilac)] focus:bg-[color:var(--color-surface)]";

const labelClass =
  "mb-2 block text-[13px] text-[color:var(--color-fg-dim)]";

const errorClass = "mt-1.5 text-[12px] text-[#ff9f9f]";

// Hide from humans but keep accessible to bots scraping the DOM.
// Bots that auto-fill will populate these; real users never see or tab here.
const honeypotStyle: React.CSSProperties = {
  position: "absolute",
  left: "-10000px",
  top: "auto",
  width: "1px",
  height: "1px",
  overflow: "hidden",
  opacity: 0,
  pointerEvents: "none",
};

export default function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [agreed, setAgreed] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setErrors({});
    setStatus("idle");

    const form = event.currentTarget;
    const data = new FormData(form);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        body: data,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        if (json?.errors) setErrors(json.errors as FieldErrors);
        setStatus("error");
        setSubmitting(false);
        return;
      }
      setStatus("success");
      form.reset();
      setAgreed(false);
      setFileName(null);
    } catch (err) {
      console.error(err);
      setStatus("error");
    } finally {
      setSubmitting(false);
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-2xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)]/60 p-10 text-center">
        <h3 className="text-2xl text-display">문의가 접수되었습니다.</h3>
        <p className="mt-3 text-[15px] leading-[1.7] text-[color:var(--color-fg-dim)]">
          48시간 안에 회신드릴게요. 보내주셔서 감사합니다.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-8 inline-flex items-center gap-2 rounded-full border border-[color:var(--color-line)] px-5 py-2.5 text-[14px] text-[color:var(--color-fg-dim)] hover:border-[color:var(--color-lilac)] hover:text-[color:var(--color-fg)]"
        >
          다른 문의 보내기
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      className="space-y-6"
      encType="multipart/form-data"
    >
      <div style={honeypotStyle} aria-hidden="true">
        <label htmlFor="hp-website">Website</label>
        <input
          id="hp-website"
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
        <label htmlFor="hp-company-url">Company URL</label>
        <input
          id="hp-company-url"
          type="text"
          name="company_url"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="project_name">
            프로젝트명 <span className="text-[color:var(--color-lilac)]">*</span>
          </label>
          <input
            id="project_name"
            name="project_name"
            type="text"
            maxLength={200}
            placeholder="예) 자체 브랜드 쇼핑몰 리뉴얼"
            className={inputClass}
            required
          />
          {errors.project_name && <p className={errorClass}>{errors.project_name}</p>}
        </div>

        <div>
          <label className={labelClass} htmlFor="contact_name">
            담당자 <span className="text-[color:var(--color-lilac)]">*</span>
          </label>
          <input
            id="contact_name"
            name="contact_name"
            type="text"
            maxLength={100}
            placeholder="성함"
            className={inputClass}
            required
          />
          {errors.contact_name && <p className={errorClass}>{errors.contact_name}</p>}
        </div>

        <div>
          <label className={labelClass} htmlFor="company">
            회사명
          </label>
          <input
            id="company"
            name="company"
            type="text"
            maxLength={200}
            placeholder="소속 (선택)"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="position">
            직책
          </label>
          <input
            id="position"
            name="position"
            type="text"
            maxLength={100}
            placeholder="예) 대표, 마케팅 팀장 (선택)"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="email">
            이메일 <span className="text-[color:var(--color-lilac)]">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            maxLength={200}
            placeholder="you@company.com"
            autoComplete="email"
            className={inputClass}
            required
          />
          {errors.email && <p className={errorClass}>{errors.email}</p>}
        </div>

        <div>
          <label className={labelClass} htmlFor="phone">
            휴대폰번호 <span className="text-[color:var(--color-lilac)]">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            maxLength={30}
            placeholder="010-1234-5678"
            autoComplete="tel"
            className={inputClass}
            required
          />
          {errors.phone && <p className={errorClass}>{errors.phone}</p>}
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="message">
          문의 내용 <span className="text-[color:var(--color-lilac)]">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          maxLength={5000}
          placeholder="프로젝트 목적, 기간, 예산 범위, 참고 자료 등 편하게 적어주세요."
          className={`${inputClass} resize-y`}
          required
        />
        {errors.message && <p className={errorClass}>{errors.message}</p>}
      </div>

      <div>
        <label className={labelClass} htmlFor="file">
          첨부 파일
        </label>
        <label
          htmlFor="file"
          className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-[color:var(--color-line)] bg-[color:var(--color-surface)]/40 px-4 py-3 text-[14px] text-[color:var(--color-fg-dim)] transition hover:border-[color:var(--color-lilac)]"
        >
          <span>
            {fileName ?? "기획서·레퍼런스·자료를 첨부해 주세요. (10MB 이하)"}
          </span>
          <span className="rounded-full border border-[color:var(--color-line)] px-3 py-1 text-[12px] text-[color:var(--color-fg)]">
            파일 선택
          </span>
        </label>
        <input
          id="file"
          name="file"
          type="file"
          className="sr-only"
          accept=".pdf,.zip,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.webp,.gif,.txt"
          onChange={(e) => {
            const f = e.target.files?.[0];
            setFileName(f ? `${f.name} (${Math.round(f.size / 1024)} KB)` : null);
          }}
        />
        {errors.file && <p className={errorClass}>{errors.file}</p>}
      </div>

      <div className="rounded-2xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)]/40 p-5">
        <h4 className="text-[15px] text-[color:var(--color-fg)]">
          개인정보 수집·이용에 대한 동의
        </h4>
        <div className="mt-3 max-h-[260px] space-y-5 overflow-y-auto pr-2 text-[13px] leading-[1.75] text-[color:var(--color-fg-dim)]">
          <p>
            두리스튜디오(이하 &ldquo;스튜디오&rdquo;)는 문의해 주신 분의 소중한
            개인정보를 다음과 같은 정책에 따라 수집·이용합니다.
          </p>

          <section>
            <h5 className="text-[color:var(--color-fg)]">
              1. 수집하는 개인정보 항목 및 수집 목적
            </h5>
            <ul className="mt-2 space-y-1.5">
              <li>
                <span className="text-[color:var(--color-muted)]">· 수집 목적&nbsp;:</span>{" "}
                정확한 상담 및 요청 사항 대응을 위한 정보 수집
              </li>
              <li>
                <span className="text-[color:var(--color-muted)]">· 필수 항목&nbsp;:</span>{" "}
                이메일(Email), 휴대폰번호(Phone), 담당자 이름(Name),
                프로젝트명(Project name), 문의 내용(Inquiry contents)
              </li>
              <li>
                <span className="text-[color:var(--color-muted)]">· 선택 항목&nbsp;:</span>{" "}
                회사명(Company), 직책(Position), 첨부 파일(File)
              </li>
              <li>
                <span className="text-[color:var(--color-muted)]">· 수집 방법&nbsp;:</span>{" "}
                홈페이지 내 Contact(문의) 폼을 통한 수집
              </li>
            </ul>
          </section>

          <section>
            <h5 className="text-[color:var(--color-fg)]">2. 개인정보 이용 및 보유 기간</h5>
            <p className="mt-2">
              스튜디오는 개인정보 수집·이용 목적이 달성된 후에는 해당 정보를
              지체 없이 파기합니다. 다만 관계 법령에 의하여 보존할 필요가 있는
              경우 법령에서 정한 기간 동안 보관하며, 그 외의 용도로는 사용하지
              않습니다.
            </p>
          </section>

          <section>
            <h5 className="text-[color:var(--color-fg)]">
              3. 동의 거부 권리 및 동의 거부 시 불이익
            </h5>
            <p className="mt-2">
              개인정보 수집·이용에 대한 동의를 거부하실 수 있습니다. 다만 필수
              항목에 대한 동의는 문의 접수에 필수적이므로, 동의하지 않으실 경우
              문의가 접수되지 않을 수 있습니다.
            </p>
          </section>
        </div>

        <label className="mt-5 flex cursor-pointer items-start gap-3 border-t border-[color:var(--color-line)] pt-4 text-[14px] text-[color:var(--color-fg)]">
          <input
            type="checkbox"
            name="agree_privacy"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-[3px] h-4 w-4 accent-[color:var(--color-lilac)]"
            required
          />
          <span>
            개인정보 수집·이용에 동의합니다.{" "}
            <span className="text-[color:var(--color-lilac)]">*</span>
          </span>
        </label>
        {errors.agree_privacy && <p className={errorClass}>{errors.agree_privacy}</p>}
      </div>

      {status === "error" && (
        <div className="rounded-xl border border-[#ff9f9f]/40 bg-[#ff9f9f]/10 px-4 py-3 text-[13px] text-[#ffb7b7]">
          전송에 실패했어요. 잠시 후 다시 시도해 주세요.
        </div>
      )}

      <div className="flex items-center gap-4 pt-2">
        <button
          type="submit"
          disabled={submitting || !agreed}
          className="inline-flex items-center gap-2 rounded-full bg-[color:var(--color-lilac)] px-6 py-3.5 text-[15px] text-[color:var(--color-bg)] transition-all hover:bg-[color:var(--color-lilac-soft)] disabled:cursor-not-allowed disabled:bg-[color:var(--color-muted)]"
        >
          {submitting ? "보내는 중…" : "문의 보내기"}
          {!submitting && <span aria-hidden>→</span>}
        </button>
        {!agreed && (
          <span className="text-[12px] text-[color:var(--color-muted)]">
            동의 후 보낼 수 있어요.
          </span>
        )}
      </div>
    </form>
  );
}
