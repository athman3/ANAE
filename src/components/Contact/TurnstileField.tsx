"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";

import { useLocale, useTranslations } from "next-intl";

interface TurnstileOptions {
  sitekey: string;
  action: string;
  language: string;
  size: "compact" | "flexible";
  callback: (token: string) => void;
  "expired-callback": () => void;
  "timeout-callback": () => void;
  "error-callback": () => boolean;
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileOptions) => string;
  remove: (widgetId: string) => void;
}

interface TurnstileFieldProps {
  siteKey: string;
  onToken: (token: string) => void;
}

export function ContactByEmail({ retry = false }: { retry?: boolean }) {
  const t = useTranslations("contact");
  const email = t("info.email.value");
  return (
    <p className="text-sm" role={retry ? undefined : "alert"}>
      {t(retry ? "form.verificationError" : "form.verificationFallback")}{" "}
      <a dir="ltr" className="break-all underline" href={`mailto:${email}`}>
        {email}
      </a>
    </p>
  );
}

export default function TurnstileField({ siteKey, onToken }: TurnstileFieldProps) {
  const locale = useLocale();
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (ready) return;
    const timeout = window.setTimeout(() => setFailed(true), 15000);
    return () => window.clearTimeout(timeout);
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    const element = container.current;
    const api = (window as Window & { turnstile?: TurnstileApi }).turnstile;
    if (!element || !api) {
      setFailed(true);
      return;
    }

    let widgetId: string | undefined;
    let size: TurnstileOptions["size"] | undefined;
    const clear = () => onToken("");
    const fail = (): boolean => {
      clear();
      setFailed(true);
      return true;
    };
    const observer = new ResizeObserver(([entry]) => {
      const nextSize = entry.contentRect.width < 300 ? "compact" : "flexible";
      if (size === nextSize) return;
      size = nextSize;
      clear();
      if (widgetId) api.remove(widgetId);
      try {
        widgetId = api.render(element, {
          sitekey: siteKey,
          action: "contact",
          language: locale,
          size,
          callback: (token) => {
            setFailed(false);
            onToken(token);
          },
          "error-callback": fail,
          "expired-callback": clear,
          "timeout-callback": clear,
        });
      } catch {
        fail();
      }
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      if (widgetId) api.remove(widgetId);
      clear();
    };
  }, [ready, locale, siteKey, onToken]);

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="lazyOnload"
        onReady={() => setReady(true)}
        onError={() => setFailed(true)}
      />
      <div ref={container} className="min-h-[65px] text-center" />
      {failed && <ContactByEmail />}
    </>
  );
}
