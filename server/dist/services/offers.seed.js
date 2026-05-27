import { offerSeeds } from "../data/offers.seed.js";
import { OfferModel } from "../models/offer.model.js";
export async function ensureOffersSeed() {
    let affectedRecords = 0;
    for (const offer of offerSeeds) {
        const result = await OfferModel.updateOne({
            slug: offer.slug,
        }, {
            $set: offer,
        }, {
            upsert: true,
            setDefaultsOnInsert: false,
        }).exec();
        affectedRecords += result.modifiedCount + result.upsertedCount;
    }
    if (affectedRecords > 0) {
        console.log("Synced Luxerra promo codes");
    }
}
