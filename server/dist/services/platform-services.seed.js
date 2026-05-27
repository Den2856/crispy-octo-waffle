import { platformServiceSeeds } from "../data/platform-services.seed.js";
import { PlatformServiceModel } from "../models/platform-service.model.js";
export async function ensurePlatformServicesSeed() {
    let affectedRecords = 0;
    const serviceSlugs = platformServiceSeeds.map((service) => service.slug);
    for (const service of platformServiceSeeds) {
        const result = await PlatformServiceModel.updateOne({
            slug: service.slug,
        }, {
            $set: service,
        }, {
            upsert: true,
            setDefaultsOnInsert: false,
        }).exec();
        affectedRecords += result.modifiedCount + result.upsertedCount;
    }
    const inactiveResult = await PlatformServiceModel.updateMany({
        slug: {
            $nin: serviceSlugs,
        },
        isPublished: true,
    }, {
        $set: {
            isPublished: false,
        },
    }).exec();
    affectedRecords += inactiveResult.modifiedCount;
    if (affectedRecords > 0) {
        console.log("Synced Luxerra platform services");
    }
}
