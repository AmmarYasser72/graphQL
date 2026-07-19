import { Router } from "express";
import { isAdmin, isAuthenticated, validation } from "../../middlewares";
import NotificationController from "./notification.controller";
import { createNotificationSchema, notificationIdParamSchema, updateNotificationSchema } from "./notification.validation";

const router = Router({ caseSensitive: true, strict: true });

router.get("/", isAuthenticated, NotificationController.getNotifications);
router.post("/", isAuthenticated, isAdmin, validation(createNotificationSchema), NotificationController.createNotification);
router.get("/:notificationId", isAuthenticated, validation(notificationIdParamSchema), NotificationController.getNotificationById);
router.patch("/:notificationId/read", isAuthenticated, validation(notificationIdParamSchema), NotificationController.markAsRead);
router.put("/:notificationId", isAuthenticated, isAdmin, validation({ ...notificationIdParamSchema, ...updateNotificationSchema }), NotificationController.updateNotification);
router.delete("/:notificationId/hard", isAuthenticated, isAdmin, validation(notificationIdParamSchema), NotificationController.hardDeleteNotification);
router.delete("/:notificationId", isAuthenticated, isAdmin, validation(notificationIdParamSchema), NotificationController.deleteNotification);

export default router;
