import type { LocalizedString } from "../models/vehicle.model.js";

export type VehicleComparisonSpecsFallback = {
  drivetrain: LocalizedString;
  trunkVolumeLiters: number;
  securityDepositUsd: number;
};

const allWheelDrive: LocalizedString = {
  ru: "Полный привод",
  en: "All-wheel drive",
};

const rearWheelDrive: LocalizedString = {
  ru: "Задний привод",
  en: "Rear-wheel drive",
};

const frontWheelDrive: LocalizedString = {
  ru: "Передний привод",
  en: "Front-wheel drive",
};

const drivetrainBySlug: Record<string, LocalizedString> = {
  "audi-s6-sportback-e-tron": allWheelDrive,
  "s6-sportback-e-tron": allWheelDrive,
  "bmw-ix-xdrive60": allWheelDrive,
  "bmw-ix-m70-xdrive": allWheelDrive,
  "bmw-ix3-50-xdrive": rearWheelDrive,
  "bmw-ix2-xdrive30": allWheelDrive,
  "bmw-ix1-xdrive30": allWheelDrive,
  "bmw-i7-edrive50": rearWheelDrive,
  "bmw-i5-m60-xdrive-sedan": allWheelDrive,
  "bmw-i4-m60-xdrive-gran-coupe": allWheelDrive,
  "bmw-xm-label": allWheelDrive,
  "bmw-x5-xdrive50e": allWheelDrive,
  "bmw-x3-30e-xdrive": allWheelDrive,
  "bmw-840i-gran-coupe": rearWheelDrive,
  "bmw-m850i-xdrive-gran-coupe": allWheelDrive,
  "bmw-m3-limousine": rearWheelDrive,
  "bmw-z4-m40i": rearWheelDrive,
  "porsche-911-gt3-rs": rearWheelDrive,
  "mercedes-amg-gt": rearWheelDrive,
  "audi-r8": allWheelDrive,
  "aston-martin-vantage": rearWheelDrive,
  "mclaren-650s": rearWheelDrive,
  "lamborghini-huracan": allWheelDrive,
  "ferrari-488-gtb": rearWheelDrive,
  "chevrolet-corvette": rearWheelDrive,
};

const trunkVolumeBySlug: Record<string, number> = {
  "audi-s6-sportback-e-tron": 502,
  "s6-sportback-e-tron": 502,
  "bmw-ix-xdrive60": 500,
  "bmw-ix-m70-xdrive": 500,
  "bmw-ix3-50-xdrive": 510,
  "bmw-ix2-xdrive30": 525,
  "bmw-ix1-xdrive30": 490,
  "bmw-i7-edrive50": 500,
  "bmw-i5-m60-xdrive-sedan": 490,
  "bmw-i4-m60-xdrive-gran-coupe": 470,
  "bmw-xm-label": 527,
  "bmw-x5-xdrive50e": 500,
  "bmw-x3-30e-xdrive": 450,
  "bmw-840i-gran-coupe": 440,
  "bmw-m850i-xdrive-gran-coupe": 440,
  "bmw-m3-limousine": 480,
  "bmw-z4-m40i": 281,
  "porsche-911-gt3-rs": 132,
  "mercedes-amg-gt": 321,
  "audi-r8": 112,
  "aston-martin-vantage": 350,
  "mclaren-650s": 144,
  "lamborghini-huracan": 100,
  "ferrari-488-gtb": 230,
  "chevrolet-corvette": 357,
};

const securityDepositBySlug: Record<string, number> = {
  "audi-s6-sportback-e-tron": 2500,
  "s6-sportback-e-tron": 2500,
  "bmw-ix-xdrive60": 2500,
  "bmw-ix-m70-xdrive": 3200,
  "bmw-ix3-50-xdrive": 2000,
  "bmw-ix2-xdrive30": 1800,
  "bmw-ix1-xdrive30": 1700,
  "bmw-i7-edrive50": 3500,
  "bmw-i5-m60-xdrive-sedan": 2800,
  "bmw-i4-m60-xdrive-gran-coupe": 2400,
  "bmw-xm-label": 4200,
  "bmw-x5-xdrive50e": 3000,
  "bmw-x3-30e-xdrive": 2200,
  "bmw-840i-gran-coupe": 2800,
  "bmw-m850i-xdrive-gran-coupe": 3500,
  "bmw-m3-limousine": 3200,
  "bmw-z4-m40i": 2400,
  "porsche-911-gt3-rs": 6500,
  "mercedes-amg-gt": 5000,
  "audi-r8": 5500,
  "aston-martin-vantage": 5200,
  "mclaren-650s": 7000,
  "lamborghini-huracan": 7500,
  "ferrari-488-gtb": 7200,
  "chevrolet-corvette": 4200,
};

function normalizeSearchValue(slug: string, name?: LocalizedString): string {
  return `${slug} ${name?.en || ""} ${name?.ru || ""}`.trim().toLowerCase();
}

function inferDrivetrain(slug: string, name?: LocalizedString): LocalizedString {
  const normalizedSlug = slug.trim().toLowerCase();
  const searchable = normalizeSearchValue(normalizedSlug, name);

  if (drivetrainBySlug[normalizedSlug]) {
    return drivetrainBySlug[normalizedSlug];
  }

  if (/xdrive|quattro|huracan|r8|\bix\b|\bix\d/.test(searchable)) {
    return allWheelDrive;
  }

  if (/front|fwd/.test(searchable)) {
    return frontWheelDrive;
  }

  return rearWheelDrive;
}

function inferTrunkVolume(slug: string, name?: LocalizedString): number {
  const normalizedSlug = slug.trim().toLowerCase();
  const searchable = normalizeSearchValue(normalizedSlug, name);

  if (trunkVolumeBySlug[normalizedSlug]) {
    return trunkVolumeBySlug[normalizedSlug];
  }

  if (/x5|xm|suv|crossover|ix/.test(searchable)) {
    return 500;
  }

  if (/gran-coupe|sedan|limousine|sportback/.test(searchable)) {
    return 460;
  }

  if (/z4|roadster|r8|huracan|mclaren|ferrari|gt3/.test(searchable)) {
    return 150;
  }

  return 320;
}

function inferSecurityDeposit(slug: string, name?: LocalizedString, horsepower = 0): number {
  const normalizedSlug = slug.trim().toLowerCase();
  const searchable = normalizeSearchValue(normalizedSlug, name);

  if (securityDepositBySlug[normalizedSlug]) {
    return securityDepositBySlug[normalizedSlug];
  }

  if (/mclaren|lamborghini|ferrari|gt3|r8/.test(searchable) || horsepower >= 650) {
    return 6500;
  }

  if (/amg|vantage|corvette|xm|m850|m60|m3/.test(searchable) || horsepower >= 500) {
    return 3500;
  }

  if (/i7|x5|ix/.test(searchable) || horsepower >= 350) {
    return 2500;
  }

  return 1800;
}

export function getVehicleComparisonSpecsFallback(
  slug: string,
  name?: LocalizedString,
  horsepower = 0,
): VehicleComparisonSpecsFallback {
  return {
    drivetrain: inferDrivetrain(slug, name),
    trunkVolumeLiters: inferTrunkVolume(slug, name),
    securityDepositUsd: inferSecurityDeposit(slug, name, horsepower),
  };
}
