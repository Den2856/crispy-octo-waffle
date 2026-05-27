import { Schema, model } from "mongoose";
const userSchema = new Schema({
    fullName: {
        type: String,
        default: "",
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    },
    phone: {
        type: String,
        default: "",
        trim: true,
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user",
    },
    avatarPath: {
        type: String,
        default: null,
    },
    avatarDataUrl: {
        type: String,
        default: null,
    },
    passwordHash: {
        type: String,
        required: true,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    resetPasswordTokenHash: {
        type: String,
        default: null,
    },
    resetPasswordExpiresAt: {
        type: Date,
        default: null,
    },
    lastLoginAt: {
        type: Date,
        default: null,
    },
    mfaEnabled: {
        type: Boolean,
        default: false,
    },
    mfaCodeHash: {
        type: String,
        default: null,
    },
    mfaCodeExpiresAt: {
        type: Date,
        default: null,
    },
}, {
    timestamps: true,
    versionKey: false,
});
userSchema.index({ email: 1 }, { unique: true });
export const UserModel = model("User", userSchema);
