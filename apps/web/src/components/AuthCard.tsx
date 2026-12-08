import { CircleAlert, CircleCheck } from "lucide-react";
import type { ReactNode } from "react";
import { currentLanguage, LANGUAGES, type Language, switchLanguage, t } from "../lib/i18n";
import { WLogo } from "./AppShell";
import { LanguageMenu } from "./LanguageMenu";

/**
 * Signed-out screen layout: Google-inspired soft cool-tinted canvas with a
 * crisp white rounded card and 4-color W mark.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[color-mix(in_oklab,var(--accent-subtle)_55%,var(--canvas))] px-4 py-12">
      <main className="w-full max-w-[460px]">
        <div className="rounded-3xl border border-border-default bg-surface p-8 shadow-[0_1px_3px_rgb(0_0_0/0.04),0_10px_28px_-8px_rgb(0_0_0/0.07)] sm:p-10">
          {children}
        </div>
        <div className="flex justify-center">
          <LanguagePicker />
        </div>
      </main>
    </div>
  );
}

/** The heading block of a signed-out screen. */
export function AuthHeading({ title, subtitle }: { title: ReactNode; subtitle?: ReactNode }) {
  return (
    <div className="mb-6">
      <div className="mb-4">
        <WLogo size={36} />
      </div>
      <h1 className="text-2xl font-normal tracking-[-0.015em] text-fg">{title}</h1>
      {subtitle && <p className="mt-1.5 text-sm leading-relaxed text-fg-secondary">{subtitle}</p>}
    </div>
  );
}

/** Sign in, reset, invitation: the layout and heading together. */
export function AuthCard(props: { title: string; subtitle?: ReactNode; children: ReactNode }) {
  return (
    <AuthLayout>
      <AuthHeading title={props.title} subtitle={props.subtitle} />
      {props.children}
    </AuthLayout>
  );
}

export function AuthError(props: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="flex items-start gap-2 rounded-md border border-danger/25 bg-danger-subtle px-2.5 py-2 text-xs text-danger"
    >
      <CircleAlert size={14} strokeWidth={1.75} className="mt-px shrink-0" />
      <span>{props.children}</span>
    </p>
  );
}

export function AuthNotice(props: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="flex items-start gap-2 rounded-md border border-success/25 bg-success-subtle px-2.5 py-2 text-xs text-success"
    >
      <CircleCheck size={14} strokeWidth={1.75} className="mt-px shrink-0" />
      <span>{props.children}</span>
    </p>
  );
}

/** Signed out, the language is this device's choice; signed in, the account's. */
function LanguagePicker() {
  const now = currentLanguage();
  return (
    <div className="mt-5">
      <LanguageMenu
        compact
        label={t("Language")}
        value={now === "pseudo" ? "en" : now}
        onChange={(value) => switchLanguage(value as Language)}
        options={LANGUAGES.map((language) => ({
          value: language.id,
          name: language.name,
          tag: language.tag,
        }))}
      />
    </div>
  );
}
