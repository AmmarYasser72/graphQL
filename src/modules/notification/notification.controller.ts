import { Request, Response } from "express";
import NotificationService from "./notification.service";
import { CreateNotificationDTO, UpdateNotificationDTO } from "./notification.dto";

class NotificationController {
    createNotification = async (req: Request, res: Response) => {
        const createNotificationDTO: CreateNotificationDTO = req.body;
        const notification = await NotificationService.createNotification(createNotificationDTO, req.user!);
        res.status(201).json({ message: "Notification created successfully", notification });
    };

    getNotifications = async (req: Request, res: Response) => {
        const notifications = await NotificationService.getNotifications(req.user!);
        res.status(200).json({ notifications });
    };

    getNotificationById = async (req: Request, res: Response) => {
        const notification = await NotificationService.getNotificationById(req.params.notificationId!, req.user!);
        res.status(200).json({ notification });
    };

    updateNotification = async (req: Request, res: Response) => {
        const updateNotificationDTO: UpdateNotificationDTO = req.body;
        const notification = await NotificationService.updateNotification(req.params.notificationId!, updateNotificationDTO);
        res.status(200).json({ message: "Notification updated successfully", notification });
    };

    markAsRead = async (req: Request, res: Response) => {
        await NotificationService.markAsRead(req.params.notificationId!, req.user!);
        res.status(200).json({ message: "Notification marked as read" });
    };

    deleteNotification = async (req: Request, res: Response) => {
        await NotificationService.deleteNotification(req.params.notificationId!);
        res.status(200).json({ message: "Notification deleted successfully" });
    };

    hardDeleteNotification = async (req: Request, res: Response) => {
        await NotificationService.hardDeleteNotification(req.params.notificationId!);
        res.status(200).json({ message: "Notification hard deleted successfully" });
    };
}

export default new NotificationController();
