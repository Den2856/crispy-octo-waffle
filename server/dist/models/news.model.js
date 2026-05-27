import { Schema, model } from "mongoose";
import { localizedStringSchema } from "./vehicle.model.js";
const newsSchema = new Schema({
    slug: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    },
    sortOrder: {
        type: Number,
        default: 0,
    },
    isPublished: {
        type: Boolean,
        default: true,
    },
    title: {
        type: localizedStringSchema,
        required: true,
    },
    excerpt: {
        type: localizedStringSchema,
        required: true,
    },
    image: {
        type: String,
        required: true,
        trim: true,
    },
    imageAlt: {
        type: localizedStringSchema,
        required: true,
    },
    publishedAt: {
        type: Date,
        required: true,
    },
    paragraphs: {
        type: [localizedStringSchema],
        default: [],
    },
    recommendedSlugs: {
        type: [String],
        default: [],
    },
}, {
    timestamps: true,
    versionKey: false,
});
newsSchema.index({ isPublished: 1, sortOrder: 1, publishedAt: -1 });
export const NewsModel = model("News", newsSchema);
