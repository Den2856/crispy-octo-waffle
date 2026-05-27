import type { LocalizedString } from "../models/vehicle.model.js";

const electricEngineType: LocalizedString = {
  ru: "Электрический",
  en: "Electric",
};

const plugInHybridEngineType: LocalizedString = {
  ru: "Подключаемый гибрид",
  en: "Plug-in hybrid",
};

const gasolineEngineType: LocalizedString = {
  ru: "Бензиновый",
  en: "Gasoline",
};

const engineTypeBySlug: Record<string, LocalizedString> = {
  "audi-s6-sportback-e-tron": electricEngineType,
  "s6-sportback-e-tron": electricEngineType,
  "bmw-ix-xdrive60": electricEngineType,
  "bmw-ix-m70-xdrive": electricEngineType,
  "bmw-ix3-50-xdrive": electricEngineType,
  "bmw-ix2-xdrive30": electricEngineType,
  "bmw-ix1-xdrive30": electricEngineType,
  "bmw-i7-edrive50": electricEngineType,
  "bmw-i5-m60-xdrive-sedan": electricEngineType,
  "bmw-i4-m60-xdrive-gran-coupe": electricEngineType,
  "bmw-xm-label": plugInHybridEngineType,
  "bmw-x5-xdrive50e": plugInHybridEngineType,
  "bmw-x3-30e-xdrive": plugInHybridEngineType,
  "bmw-840i-gran-coupe": gasolineEngineType,
  "bmw-m850i-xdrive-gran-coupe": gasolineEngineType,
  "bmw-m3-limousine": gasolineEngineType,
  "bmw-z4-m40i": gasolineEngineType,
  "porsche-911-gt3-rs": gasolineEngineType,
  "mercedes-amg-gt": gasolineEngineType,
  "audi-r8": gasolineEngineType,
  "aston-martin-vantage": gasolineEngineType,
  "mclaren-650s": gasolineEngineType,
  "lamborghini-huracan": gasolineEngineType,
  "ferrari-488-gtb": gasolineEngineType,
  "chevrolet-corvette": gasolineEngineType,
};

export function getVehicleEngineTypeFallback(
  slug: string,
  name?: LocalizedString,
): LocalizedString {
  const normalizedSlug = slug.trim().toLowerCase();
  const normalizedName = `${name?.en || ""} ${name?.ru || ""}`.toLowerCase();
  const searchable = `${normalizedSlug} ${normalizedName}`;

  if (engineTypeBySlug[normalizedSlug]) {
    return engineTypeBySlug[normalizedSlug];
  }

  if (/\b(30e|50e)\b|xdrive50e|xdrive30e|xm-label|\bxm\b/.test(searchable)) {
    return plugInHybridEngineType;
  }

  if (/e-tron|edrive|\bix\d?\b|\bi[457]\b/.test(searchable)) {
    return electricEngineType;
  }

  if (/m3|m850i|840i|z4|m40i|gt3|amg|r8|vantage|huracan|ferrari|corvette|mclaren/.test(searchable)) {
    return gasolineEngineType;
  }

  return electricEngineType;
}
