import { model, models } from "mongoose";
import { INotification } from "../../../shared";
import { notificationSchema } from "./notification.schema";

export const Notification = models.Notification || model<INotification>("Notification", notificationSchema);
