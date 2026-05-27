import { VehicleModel } from "../models/vehicle.model.js";
import { getVehicleComparisonSpecsFallback } from "../utils/vehicle-comparison-specs.js";
import { getVehicleEngineTypeFallback } from "../utils/vehicle-engine-types.js";
export async function ensureVehicleEngineTypes() {
    const vehiclesWithoutEngineType = await VehicleModel.find({
        isPublished: true,
        $or: [
            { engineType: { $exists: false } },
            { "engineType.ru": { $exists: false } },
            { "engineType.en": { $exists: false } },
            { "engineType.ru": "" },
            { "engineType.en": "" },
        ],
    })
        .select("slug name")
        .exec();
    if (!vehiclesWithoutEngineType.length) {
        return;
    }
    await VehicleModel.bulkWrite(vehiclesWithoutEngineType.map((vehicle) => ({
        updateOne: {
            filter: {
                _id: vehicle._id,
            },
            update: {
                $set: {
                    engineType: getVehicleEngineTypeFallback(vehicle.slug, vehicle.name),
                },
            },
        },
    })));
    console.log(`Synced engine type for ${vehiclesWithoutEngineType.length} vehicles`);
}
export async function ensureVehicleComparisonSpecs() {
    const vehiclesWithoutComparisonSpecs = await VehicleModel.find({
        isPublished: true,
        $or: [
            { drivetrain: { $exists: false } },
            { "drivetrain.ru": { $exists: false } },
            { "drivetrain.en": { $exists: false } },
            { "drivetrain.ru": "" },
            { "drivetrain.en": "" },
            { trunkVolumeLiters: { $exists: false } },
            { trunkVolumeLiters: { $lte: 0 } },
            { securityDepositUsd: { $exists: false } },
            { securityDepositUsd: { $lte: 0 } },
        ],
    })
        .select("slug name horsepower")
        .exec();
    if (!vehiclesWithoutComparisonSpecs.length) {
        return;
    }
    await VehicleModel.bulkWrite(vehiclesWithoutComparisonSpecs.map((vehicle) => ({
        updateOne: {
            filter: {
                _id: vehicle._id,
            },
            update: {
                $set: getVehicleComparisonSpecsFallback(vehicle.slug, vehicle.name, vehicle.horsepower),
            },
        },
    })));
    console.log(`Synced comparison specs for ${vehiclesWithoutComparisonSpecs.length} vehicles`);
}
