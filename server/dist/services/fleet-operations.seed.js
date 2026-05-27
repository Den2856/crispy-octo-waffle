import { AvailabilityBlockModel } from "../models/availability-block.model.js";
import { BookingModel } from "../models/booking.model.js";
import { DamageReportModel } from "../models/damage-report.model.js";
import { LocationModel } from "../models/location.model.js";
import { MaintenanceRecordModel } from "../models/maintenance-record.model.js";
import { PaymentModel } from "../models/payment.model.js";
import { RentalAddonModel } from "../models/rental-addon.model.js";
import { VehicleModel } from "../models/vehicle.model.js";
const locationSeeds = [
    {
        slug: "vnukovo-3-private-terminal",
        name: {
            ru: "Внуково-3",
            en: "Vnukovo-3 Private Terminal",
        },
        address: {
            ru: "Москва, аэропорт Внуково, терминал бизнес-авиации",
            en: "Moscow, Vnukovo airport, business aviation terminal",
        },
        city: "Moscow",
        country: "RU",
        kind: "airport",
        deliveryFeeUsd: 160,
        leadTimeMinutes: 120,
        isActive: true,
        sortOrder: 1,
    },
    {
        slug: "moscow-city-showroom",
        name: {
            ru: "Шоурум Москва-Сити",
            en: "Moscow City Showroom",
        },
        address: {
            ru: "Москва, Пресненская набережная",
            en: "Moscow, Presnenskaya Embankment",
        },
        city: "Moscow",
        country: "RU",
        kind: "office",
        deliveryFeeUsd: 0,
        leadTimeMinutes: 45,
        isActive: true,
        sortOrder: 2,
    },
    {
        slug: "rublevka-delivery-zone",
        name: {
            ru: "Зона доставки Рублёвка",
            en: "Rublevka Delivery Zone",
        },
        address: {
            ru: "Рублёво-Успенское направление",
            en: "Rublevo-Uspenskoye direction",
        },
        city: "Moscow Region",
        country: "RU",
        kind: "delivery_zone",
        deliveryFeeUsd: 190,
        leadTimeMinutes: 180,
        isActive: true,
        sortOrder: 3,
    },
];
const addonSeeds = [
    {
        code: "chauffeur",
        name: {
            ru: "Персональный водитель",
            en: "Private chauffeur",
        },
        description: {
            ru: "Профессиональный водитель Luxerra для трансферов и маршрутов по городу.",
            en: "A professional Luxerra driver for transfers and city routes.",
        },
        category: "service",
        amountUsd: 210,
        unit: "hour",
        minQuantity: 4,
        maxQuantity: 24,
        isActive: true,
        isPublic: true,
        sortOrder: 1,
    },
    {
        code: "premium-insurance",
        name: {
            ru: "Расширенная страховка",
            en: "Premium insurance",
        },
        description: {
            ru: "Уменьшенный депозит и расширенное покрытие на период аренды.",
            en: "Reduced deposit and extended coverage during the rental period.",
        },
        category: "insurance",
        amountUsd: 95,
        unit: "day",
        minQuantity: 1,
        maxQuantity: 30,
        isActive: true,
        isPublic: true,
        sortOrder: 2,
    },
    {
        code: "airport-meet",
        name: {
            ru: "Встреча в аэропорту",
            en: "Airport meet and greet",
        },
        description: {
            ru: "Менеджер встретит клиента в зоне прилета и передаст автомобиль без ожидания.",
            en: "A manager meets the client at arrivals and hands off the vehicle without waiting.",
        },
        category: "service",
        amountUsd: 160,
        unit: "fixed",
        minQuantity: 1,
        maxQuantity: 1,
        isActive: true,
        isPublic: true,
        sortOrder: 3,
    },
    {
        code: "child-seat",
        name: {
            ru: "Детское кресло",
            en: "Child seat",
        },
        description: {
            ru: "Сертифицированное детское кресло, установленное до выдачи автомобиля.",
            en: "A certified child seat installed before vehicle handoff.",
        },
        category: "comfort",
        amountUsd: 35,
        unit: "day",
        minQuantity: 1,
        maxQuantity: 30,
        isActive: true,
        isPublic: true,
        sortOrder: 4,
    },
];
const fallbackVehicles = [
    {
        slug: "bmw-ix-xdrive60",
        name: "BMW iX xDrive60",
        dailyRateUsd: 890,
    },
    {
        slug: "bmw-ix-m70-xdrive",
        name: "BMW iX M70 xDrive",
        dailyRateUsd: 1250,
    },
    {
        slug: "bmw-ix3-50-xdrive",
        name: "BMW iX3 50 xDrive",
        dailyRateUsd: 760,
    },
    {
        slug: "bmw-i7-edrive50",
        name: "BMW i7 eDrive50",
        dailyRateUsd: 1180,
    },
];
const demoBookingSeeds = [
    {
        email: "operations.demo.01@luxerra.example",
        fullName: "Alex Morgan",
        vehicleIndex: 0,
        pickupOffsetDays: -2,
        dropoffOffsetDays: 1,
        status: "active",
        addonsTotalUsd: 420,
    },
    {
        email: "operations.demo.02@luxerra.example",
        fullName: "Sophia Bennett",
        vehicleIndex: 1,
        pickupOffsetDays: 4,
        dropoffOffsetDays: 7,
        status: "confirmed",
        addonsTotalUsd: 255,
    },
    {
        email: "operations.demo.03@luxerra.example",
        fullName: "Michael Stone",
        vehicleIndex: 2,
        pickupOffsetDays: 9,
        dropoffOffsetDays: 12,
        status: "prepared",
        addonsTotalUsd: 160,
    },
    {
        email: "operations.demo.04@luxerra.example",
        fullName: "Isabella Reed",
        vehicleIndex: 3,
        pickupOffsetDays: -14,
        dropoffOffsetDays: -11,
        status: "completed",
        addonsTotalUsd: 95,
    },
];
function startOfDay(value = new Date()) {
    const next = new Date(value);
    next.setHours(0, 0, 0, 0);
    return next;
}
function daysFromNow(offsetDays, hour = 10) {
    const next = startOfDay();
    next.setDate(next.getDate() + offsetDays);
    next.setHours(hour, 0, 0, 0);
    return next;
}
function getRentalDays(startDate, endDate) {
    const millisecondsPerDay = 1000 * 60 * 60 * 24;
    return Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / millisecondsPerDay));
}
function getVehicleName(vehicle, vehicleIndex) {
    if (!vehicle) {
        return fallbackVehicles[vehicleIndex % fallbackVehicles.length].name;
    }
    return vehicle.name.en || vehicle.name.ru;
}
function getVehicleSlug(vehicle, vehicleIndex) {
    return vehicle?.slug || fallbackVehicles[vehicleIndex % fallbackVehicles.length].slug;
}
function getVehicleDailyRate(vehicle, vehicleIndex) {
    const dailyRate = vehicle?.rates.find((rate) => rate.key === "one-day")?.amount;
    return dailyRate || fallbackVehicles[vehicleIndex % fallbackVehicles.length].dailyRateUsd;
}
function getVehicleAt(vehicles, index) {
    return vehicles[index] || vehicles[index % Math.max(vehicles.length, 1)] || null;
}
async function getSeedVehicles() {
    return VehicleModel.find({
        isPublished: true,
    })
        .sort({
        sortOrder: 1,
        createdAt: -1,
    })
        .limit(8)
        .exec();
}
async function ensureDemoBookings() {
    const existingBookings = await BookingModel.find({})
        .sort({
        createdAt: -1,
    })
        .limit(6)
        .exec();
    if (existingBookings.length >= 4) {
        return existingBookings;
    }
    const vehicles = await getSeedVehicles();
    const seedsToCreate = demoBookingSeeds.slice(0, 4 - existingBookings.length);
    for (const seed of seedsToCreate) {
        const vehicle = getVehicleAt(vehicles, seed.vehicleIndex);
        const pickupDate = daysFromNow(seed.pickupOffsetDays);
        const dropoffDate = daysFromNow(seed.dropoffOffsetDays);
        const rentalDays = getRentalDays(pickupDate, dropoffDate);
        const baseDailyRateUsd = getVehicleDailyRate(vehicle, seed.vehicleIndex);
        const deliveryFeeUsd = 160;
        const totalAmountUsd = baseDailyRateUsd * rentalDays + deliveryFeeUsd + seed.addonsTotalUsd;
        await BookingModel.updateOne({
            email: seed.email,
        }, {
            $set: {
                userId: null,
                fullName: seed.fullName,
                email: seed.email,
                vehicleSlug: getVehicleSlug(vehicle, seed.vehicleIndex),
                vehicleName: getVehicleName(vehicle, seed.vehicleIndex),
                pickupLocationSlug: "moscow-city-showroom",
                pickupLocationName: "Moscow City Showroom",
                dropoffLocationSlug: "vnukovo-3-private-terminal",
                dropoffLocationName: "Vnukovo-3 Private Terminal",
                pickupDate,
                dropoffDate,
                rentalDays,
                baseDailyRateUsd,
                dailyRateUsd: baseDailyRateUsd,
                discountRateApplied: 0,
                loyaltyTierApplied: "none",
                deliveryFeeUsd,
                addonsTotalUsd: seed.addonsTotalUsd,
                addonSelections: [],
                promoId: null,
                promoCode: "",
                promoTitle: "",
                promoDiscountUsd: 0,
                totalAmountUsd,
                locale: "en",
                status: seed.status,
            },
        }, {
            upsert: true,
            setDefaultsOnInsert: true,
            runValidators: true,
        }).exec();
    }
    return BookingModel.find({})
        .sort({
        createdAt: -1,
    })
        .limit(6)
        .exec();
}
async function ensureOperationalCollectionsSeed() {
    const [vehicles, bookings] = await Promise.all([getSeedVehicles(), ensureDemoBookings()]);
    const getSeedVehicleSlug = (index) => getVehicleSlug(getVehicleAt(vehicles, index), index);
    let syncedRecords = 0;
    const paymentSeeds = [
        {
            reference: "PAY-SEED-RENTAL-001",
            bookingIndex: 0,
            provider: "card",
            status: "paid",
            type: "rental",
            amountRatio: 1,
            notes: "Paid by card after concierge confirmation.",
        },
        {
            reference: "PAY-SEED-DEPOSIT-001",
            bookingIndex: 1,
            provider: "bank_transfer",
            status: "authorized",
            type: "deposit",
            amountRatio: 0.25,
            notes: "Security deposit authorization is held until vehicle return.",
        },
        {
            reference: "PAY-SEED-RENTAL-002",
            bookingIndex: 2,
            provider: "cash",
            status: "pending",
            type: "rental",
            amountRatio: 1,
            notes: "Cash settlement scheduled during handoff.",
        },
        {
            reference: "PAY-SEED-DAMAGE-001",
            bookingIndex: 3,
            provider: "manual",
            status: "paid",
            type: "damage_charge",
            amountRatio: 0.12,
            notes: "Minor wheel repair charge approved by client.",
        },
    ];
    for (const seed of paymentSeeds) {
        const booking = bookings[seed.bookingIndex] || bookings[0];
        if (!booking) {
            continue;
        }
        const amountUsd = Math.max(seed.type === "deposit" ? 500 : 0, Math.round((booking.totalAmountUsd || 1000) * seed.amountRatio));
        const result = await PaymentModel.updateOne({
            reference: seed.reference,
        }, {
            $set: {
                bookingId: booking._id,
                userId: booking.userId || null,
                provider: seed.provider,
                status: seed.status,
                type: seed.type,
                amountUsd,
                currency: "USD",
                reference: seed.reference,
                notes: seed.notes,
                paidAt: seed.status === "paid" ? daysFromNow(-1, 15) : null,
            },
        }, {
            upsert: true,
            setDefaultsOnInsert: true,
            runValidators: true,
        }).exec();
        syncedRecords += result.modifiedCount + result.upsertedCount;
    }
    const maintenanceSeeds = [
        {
            vehicleIndex: 0,
            type: "detailing",
            status: "in_progress",
            title: "Ceramic detailing and cabin refresh",
            vendorName: "Luxerra Detailing Studio",
            odometerKm: 18420,
            startOffsetDays: 1,
            endOffsetDays: 2,
            estimatedCostUsd: 780,
            actualCostUsd: 0,
            notes: "Full paint inspection, ceramic top-up, and interior ozone treatment.",
        },
        {
            vehicleIndex: 1,
            type: "inspection",
            status: "planned",
            title: "Pre-season technical inspection",
            vendorName: "BMW Premium Service",
            odometerKm: 12680,
            startOffsetDays: 6,
            endOffsetDays: 7,
            estimatedCostUsd: 960,
            actualCostUsd: 0,
            notes: "Brake, suspension, software, and charging system inspection before weekend rentals.",
        },
        {
            vehicleIndex: 2,
            type: "tire_service",
            status: "completed",
            title: "Performance tire replacement",
            vendorName: "M Performance Service",
            odometerKm: 24110,
            startOffsetDays: -8,
            endOffsetDays: -7,
            estimatedCostUsd: 1320,
            actualCostUsd: 1280,
            notes: "Rear tire set replaced and alignment completed.",
        },
    ];
    for (const seed of maintenanceSeeds) {
        const vehicleSlug = getSeedVehicleSlug(seed.vehicleIndex);
        const scheduledStartDate = daysFromNow(seed.startOffsetDays, 9);
        const scheduledEndDate = daysFromNow(seed.endOffsetDays, 18);
        const record = await MaintenanceRecordModel.findOneAndUpdate({
            vehicleSlug,
            title: seed.title,
        }, {
            $set: {
                vehicleSlug,
                type: seed.type,
                status: seed.status,
                title: seed.title,
                vendorName: seed.vendorName,
                odometerKm: seed.odometerKm,
                scheduledStartDate,
                scheduledEndDate,
                completedAt: seed.status === "completed" ? scheduledEndDate : null,
                estimatedCostUsd: seed.estimatedCostUsd,
                actualCostUsd: seed.actualCostUsd,
                notes: seed.notes,
                createdByUserId: null,
            },
        }, {
            upsert: true,
            new: true,
            setDefaultsOnInsert: true,
            runValidators: true,
        }).exec();
        if (!record) {
            continue;
        }
        const sourceId = record._id;
        const shouldBlock = seed.status === "planned" || seed.status === "in_progress";
        const block = await AvailabilityBlockModel.findOneAndUpdate({
            sourceType: "maintenance",
            sourceId,
        }, {
            $set: {
                vehicleSlug,
                reason: "maintenance",
                status: shouldBlock ? (seed.status === "in_progress" ? "active" : "scheduled") : "resolved",
                title: seed.title,
                startDate: scheduledStartDate,
                endDate: scheduledEndDate,
                notes: seed.notes,
                sourceType: "maintenance",
                sourceId,
                createdByUserId: null,
            },
        }, {
            upsert: shouldBlock,
            new: true,
            setDefaultsOnInsert: true,
            runValidators: true,
        }).exec();
        if (block && (!record.availabilityBlockId || record.availabilityBlockId.toString() !== block.id)) {
            record.availabilityBlockId = block._id;
            await record.save();
        }
        syncedRecords += 1;
    }
    const manualAvailabilitySeeds = [
        {
            vehicleIndex: 3,
            reason: "private_event",
            status: "scheduled",
            title: "Private launch event hold",
            startOffsetDays: 10,
            endOffsetDays: 12,
            notes: "Vehicle reserved for a partner launch event and showroom media day.",
        },
        {
            vehicleIndex: 2,
            reason: "cleaning",
            status: "scheduled",
            title: "Post-rental deep cleaning window",
            startOffsetDays: 3,
            endOffsetDays: 4,
            notes: "Cleaning buffer after a long-distance booking before next handoff.",
        },
    ];
    for (const seed of manualAvailabilitySeeds) {
        const vehicleSlug = getSeedVehicleSlug(seed.vehicleIndex);
        const result = await AvailabilityBlockModel.updateOne({
            vehicleSlug,
            title: seed.title,
            sourceType: "manual",
        }, {
            $set: {
                vehicleSlug,
                reason: seed.reason,
                status: seed.status,
                title: seed.title,
                startDate: daysFromNow(seed.startOffsetDays, 8),
                endDate: daysFromNow(seed.endOffsetDays, 20),
                notes: seed.notes,
                sourceType: "manual",
                sourceId: null,
                createdByUserId: null,
            },
        }, {
            upsert: true,
            setDefaultsOnInsert: true,
            runValidators: true,
        }).exec();
        syncedRecords += result.modifiedCount + result.upsertedCount;
    }
    const damageSeeds = [
        {
            bookingIndex: 0,
            vehicleIndex: 0,
            severity: "minor",
            status: "estimated",
            description: "Small curb rash on right rear wheel after return inspection.",
            repairEstimateUsd: 420,
            chargeToCustomerUsd: 280,
            reportedOffsetDays: -1,
            resolvedOffsetDays: undefined,
            shouldBlockVehicle: false,
        },
        {
            bookingIndex: 3,
            vehicleIndex: 1,
            severity: "moderate",
            status: "in_repair",
            description: "Front bumper paint scuff requires paint correction and sensor calibration.",
            repairEstimateUsd: 1450,
            chargeToCustomerUsd: 900,
            reportedOffsetDays: -3,
            resolvedOffsetDays: undefined,
            shouldBlockVehicle: true,
        },
        {
            bookingIndex: 2,
            vehicleIndex: 2,
            severity: "minor",
            status: "resolved",
            description: "Interior trim scratch polished during scheduled detailing.",
            repairEstimateUsd: 180,
            chargeToCustomerUsd: 0,
            reportedOffsetDays: -9,
            resolvedOffsetDays: -7,
            shouldBlockVehicle: false,
        },
    ];
    for (const seed of damageSeeds) {
        const booking = bookings[seed.bookingIndex] || null;
        const vehicleSlug = booking?.vehicleSlug || getSeedVehicleSlug(seed.vehicleIndex);
        const report = await DamageReportModel.findOneAndUpdate({
            vehicleSlug,
            description: seed.description,
        }, {
            $set: {
                bookingId: booking?._id || null,
                vehicleSlug,
                severity: seed.severity,
                status: seed.status,
                description: seed.description,
                photoUrls: [],
                repairEstimateUsd: seed.repairEstimateUsd,
                chargeToCustomerUsd: seed.chargeToCustomerUsd,
                reportedAt: daysFromNow(seed.reportedOffsetDays, 13),
                resolvedAt: seed.resolvedOffsetDays === undefined ? null : daysFromNow(seed.resolvedOffsetDays, 16),
                createdByUserId: null,
            },
        }, {
            upsert: true,
            new: true,
            setDefaultsOnInsert: true,
            runValidators: true,
        }).exec();
        if (report && seed.shouldBlockVehicle) {
            const sourceId = report._id;
            await AvailabilityBlockModel.updateOne({
                sourceType: "damage",
                sourceId,
            }, {
                $set: {
                    vehicleSlug,
                    reason: "damage",
                    status: "active",
                    title: "Damage repair hold",
                    startDate: daysFromNow(0, 8),
                    endDate: daysFromNow(2, 20),
                    notes: seed.description,
                    sourceType: "damage",
                    sourceId,
                    createdByUserId: null,
                },
            }, {
                upsert: true,
                setDefaultsOnInsert: true,
                runValidators: true,
            }).exec();
        }
        syncedRecords += 1;
    }
    if (syncedRecords > 0) {
        console.log("Synced Luxerra operational demo records");
    }
}
export async function ensureFleetOperationsSeed() {
    let affectedRecords = 0;
    const locationSlugs = locationSeeds.map((location) => location.slug);
    const addonCodes = addonSeeds.map((addon) => addon.code);
    for (const location of locationSeeds) {
        const result = await LocationModel.updateOne({
            slug: location.slug,
        }, {
            $set: location,
        }, {
            upsert: true,
            setDefaultsOnInsert: false,
        }).exec();
        affectedRecords += result.modifiedCount + result.upsertedCount;
    }
    for (const addon of addonSeeds) {
        const result = await RentalAddonModel.updateOne({
            code: addon.code,
        }, {
            $set: addon,
        }, {
            upsert: true,
            setDefaultsOnInsert: false,
        }).exec();
        affectedRecords += result.modifiedCount + result.upsertedCount;
    }
    const inactiveLocationsResult = await LocationModel.updateMany({
        slug: {
            $nin: locationSlugs,
        },
        isActive: true,
    }, {
        $set: {
            isActive: false,
        },
    }).exec();
    const inactiveAddonsResult = await RentalAddonModel.updateMany({
        code: {
            $nin: addonCodes,
        },
        isActive: true,
    }, {
        $set: {
            isActive: false,
        },
    }).exec();
    affectedRecords += inactiveLocationsResult.modifiedCount + inactiveAddonsResult.modifiedCount;
    if (affectedRecords > 0) {
        console.log("Synced Luxerra fleet operation dictionaries");
    }
    await ensureOperationalCollectionsSeed();
}
