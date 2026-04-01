import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";

function stableVarsKey(o?: Record<string, unknown>): string {
    if (!o) return "";
    return Object.keys(o)
        .sort()
        .map((k) => `${k}:${String(o[k])}`)
        .join("|");
}

type Options = {
    siteName?: string;
    separator?: string;         // e.g. " • " | " – "
    includeSiteName?: boolean;  // toggle suffix
};

export function usePageTitle(
    i18nKey: string | null,
    vars?: Record<string, unknown>,
    fallback?: string,
    opts?: Options
) {
    const { t, i18n } = useTranslation();

    const siteName =
        opts?.siteName ??
        (import.meta as unknown as { env?: { VITE_SITE_NAME?: string } })?.env?.VITE_SITE_NAME ??
        "Hosbooking";

    const separator = opts?.separator ?? " • ";
    const includeSiteName = opts?.includeSiteName ?? true;

    const keyForVars = useMemo(() => stableVarsKey(vars), [vars]);

    useEffect(() => {
        const translated = i18nKey ? t(i18nKey, vars) : fallback || siteName;
        const title = includeSiteName ? `${translated}${separator}${siteName}` : translated;
        if (document.title !== title) {
            document.title = title;
        }
    }, [
        i18n.resolvedLanguage,
        i18nKey,
        keyForVars,
        vars,
        includeSiteName,
        separator,
        siteName,
        t,
        fallback,
    ]);
}
