import { newsSeeds } from "../data/news.seed.js";
import { NewsModel } from "../models/news.model.js";
export async function ensureNewsSeed() {
    for (const article of newsSeeds) {
        await NewsModel.updateOne({ slug: article.slug }, { $setOnInsert: article }, { upsert: true }).exec();
    }
}
