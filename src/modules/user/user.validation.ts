import z from "zod";
import { UserGender } from "../../shared";

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid user ID");
const genderSchema = z.union([z.literal(UserGender.male), z.literal(UserGender.female)]).optional();

export const userIdParamSchema = {
    params: z.object({
        userId: objectIdSchema,
    }),
};

export const updateProfileSchema = {
    body: z.object({
        username: z.string().min(3, "Name must be at least 3 characters long").trim().optional(),
        age: z.number().min(13, "You must be at least 13 years old").max(120, "Invalid age").optional(),
        gender: genderSchema,
        bio: z.string().max(160, "Bio cannot exceed 160 characters").trim().optional(),
        profilePicture: z.string().url("Invalid profile picture URL").optional(),
        coverPicture: z.string().url("Invalid cover picture URL").optional(),
    }).strict().refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required",
    }),
};

export const fcmTokenSchema = {
    body: z.object({
        token: z.string().min(10, "FCM token is required").trim(),
    }).strict(),
};
