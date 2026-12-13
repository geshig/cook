/**
 * The book's price in one place. A promo has an end time; when it passes the
 * site and the checkout go back to the regular price on their own. To run
 * another promo, change PROMO (price and end) and deploy.
 */
export const REGULAR = { book: 5000, forTwo: 7400, gift: 1999 } as const;

/** A named stretch of the promo: shown in the bar until `until`, then the next one. */
export type PromoLabel = { name: string; until: string; emoji: string; theme?: "xmas" };

export const PROMO: { book: number; forTwo: number; gift: number; until: string; names?: PromoLabel[] } | null = {
  book: 2499,
  forTwo: 3999,
  gift: 1999,
  // Renews itself every day: the timer counts to 23:59 and resets at
  // midnight. The promo itself runs until this date (move it to stop).
  until: "2026-12-31T23:59:59+02:00",
  // Names for the promo bar next to the buy button, in date order: each one
  // is shown until its `until`. Between/after them the bar says "−50% отстъпка".
  names: [
    { name: "Черен петък", until: "2026-12-01T23:59:59+02:00", emoji: "🖤" },
    { name: "Коледна промоция", until: "2026-12-26T23:59:59+02:00", emoji: "🎄", theme: "xmas" },
    { name: "Новогодишна промоция", until: "2026-12-31T23:59:59+02:00", emoji: "🥂", theme: "xmas" },
  ],
};

/** The promo's label right now (name, emoji, theme), or null between/after the named stretches. */
export function promoLabel(now = Date.now()): PromoLabel | null {
  if (!PROMO?.names) return null;
  return PROMO.names.find((n) => now <= new Date(n.until).getTime()) ?? null;
}

/** Just the name, for places that only need the text. */
export function promoName(now = Date.now()): string | null {
  return promoLabel(now)?.name ?? null;
}

/** What the timer counts to: the end of today in Sofia, or the promo end if sooner. */
export function promoDeadline(now = Date.now()): number {
  if (!PROMO) return 0;
  const end = new Date(PROMO.until).getTime();
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Sofia", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const tz =
    new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Sofia", timeZoneName: "shortOffset" })
      .formatToParts(now)
      .find((p) => p.type === "timeZoneName")?.value ?? "GMT+2";
  const m = tz.match(/GMT([+-])(\d+)(?::(\d+))?/);
  const off = m ? `${m[1]}${m[2].padStart(2, "0")}:${(m[3] ?? "00").padStart(2, "0")}` : "+02:00";
  const dayEnd = new Date(`${day}T23:59:59${off}`).getTime();
  return Math.min(end, dayEnd);
}

export function promoActive(now = Date.now()): boolean {
  return !!PROMO && now < new Date(PROMO.until).getTime();
}

/** Cents for the book, the book for two, and a gift access, right now. */
export function prices(now = Date.now()) {
  return promoActive(now) && PROMO ? { book: PROMO.book, forTwo: PROMO.forTwo, gift: PROMO.gift } : { ...REGULAR };
}

/** 2499 → "24,99 €", 4700 → "47 €" */
export function eur(cents: number): string {
  const whole = cents % 100 === 0;
  return `${whole ? cents / 100 : (cents / 100).toFixed(2).replace(".", ",")} €`;
}
