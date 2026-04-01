// lib/active-reservation.ts
export type ActiveReservation = {
    id: string;                 // reservation.id
    ref: string;                // reservation.referenceNumber
    step: "billing" | "note" | "payment" | "done";
    expiresAt?: string;         // ISO - normalized to min(provided, savedAt + 1h)
    locale?: string;
    savedAt: number;            // ms epoch
};

const KEY = "activeReservation:v1";
const ONE_HOUR = 60 * 60 * 1000;
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

/** Returns ISO date for the earlier of (provided expiresAt, savedAt + 1h). */
function normalizeExpiry(expiresAt: string | undefined, savedAt: number): string {
    const soft = savedAt + ONE_HOUR;
    if (!expiresAt) return new Date(soft).toISOString();
    const parsed = Date.parse(expiresAt);
    if (Number.isNaN(parsed)) return new Date(soft).toISOString();
    return new Date(Math.min(parsed, soft)).toISOString();
}

export function getActiveReservation(): ActiveReservation | null {
    try {
        const raw = localStorage.getItem(KEY);
        if (!raw) return null;

        const data = JSON.parse(raw) as ActiveReservation;

        // Safety GC for very old records
        if (Date.now() - (data.savedAt ?? 0) > SEVEN_DAYS) {
            localStorage.removeItem(KEY);
            return null;
        }

        // Enforce 1h cap (and any provided earlier expiresAt)
        const effectiveExpiry = Date.parse(
            normalizeExpiry(data.expiresAt, data.savedAt ?? Date.now())
        );
        if (Date.now() >= effectiveExpiry) {
            localStorage.removeItem(KEY);
            return null;
        }

        return data;
    } catch {
        return null;
    }
}

export function setActiveReservation(
    data: Partial<ActiveReservation> & Pick<ActiveReservation, "id" | "ref">
) {
    const prev = getActiveReservation();
    const savedAt = Date.now();

    const merged: ActiveReservation = {
        id: data.id,
        ref: data.ref,
        step: data.step ?? prev?.step ?? "billing",
        // 1h TTL baked in (and honors earlier provided expiresAt if any)
        expiresAt: normalizeExpiry(data.expiresAt ?? prev?.expiresAt, savedAt),
        locale: data.locale ?? prev?.locale,
        savedAt,
    };

    localStorage.setItem(KEY, JSON.stringify(merged));
    return merged;
}

export function clearActiveReservation() {
    localStorage.removeItem(KEY);
}
