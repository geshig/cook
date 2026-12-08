/** Who sells and who controls the data. One place to update for the legal pages. */
export const SELLER = {
  company: "„ГЕОРГИ ТЕРЗИЕВ - ГЕША“ ЕООД",
  eik: "209036850",
  vat: "BG209036850",
  manager: "Георги Емилов Терзиев",
  /** Седалище и адрес на управление (от Търговския регистър). */
  address: "гр. Плевен, България",
  phone: "",
  city: "гр. Плевен, България",
  email: "hello@geshapov.com",
  site: "www.geshapov.com",
};

/** "фирма, ЕИК …, ДДС № …, адрес" in one line, for the legal pages. */
export function sellerLine(): string {
  return [
    SELLER.company,
    `ЕИК ${SELLER.eik}`,
    `ДДС № ${SELLER.vat}`,
    SELLER.address || SELLER.city,
  ].join(", ");
}

export const LEGAL_UPDATED = "8 декември 2026 г.";
