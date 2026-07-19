import z from "zod";
import { CreateNotificationDTO, UpdateNotificationDTO } from "./notification.dto";

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid ID");
const notificationBodySchema = z.object({
    title: z.string().min(1, "Title is required").max(120, "Title cannot exceed 120 characters").trim(),
    body: z.string().min(1, "Body is required").max(500, "Body cannot exceed 500 characters").trim(),
    data: z.record(z.string(), z.unknown()).optional(),
    recipientId: objectIdSchema.optional(),
}).strict();

export const createNotificationSchema = {
    body: notificationBodySchema as unknown as z.ZodType<CreateNotificationDTO>,
};

export const updateNotificationSchema = {
    body: notificationBodySchema.partial().refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required",
    }) as unknown as z.ZodType<UpdateNotificationDTO>,
};

export const notificationIdParamSchema = {
    params: z.object({
        notificationId: objectIdSchema,
    }),
};
