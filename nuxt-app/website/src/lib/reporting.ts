import * as Sentry from "@sentry/react";

type Opts = {
  level?: "error" | "warning" | "info";
  tags?: Record<string, string>;
  extra?: Record<string, unknown>;
};

export function reportError(err: unknown, message?: string, opts: Opts = {}) {
  if (import.meta.env.DEV) {
    console.error(message ?? "Error", err);
  }
  Sentry.captureException(err, {
    level: opts.level ?? "error",
    tags: opts.tags,
    extra: { message, ...opts.extra },
  });
}

export function reportMessage(message: string, opts: Opts = {}) {
  if (import.meta.env.DEV) {
    console.error(message);
  }
  Sentry.captureMessage(message, {
    level: opts.level ?? "error",
    tags: opts.tags,
    extra: opts.extra,
  });
}
