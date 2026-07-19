import { Types } from "mongoose";
import { NotificationRepository, UserRepository } from "../../db";
import { INotification, IUser, UserRole } from "../../shared";
import FcmService from "../../services/fcm.service";
import { BadRequestException, NotFoundException, UnauthorizedException } from "../../utils";
import { CreateNotificationDTO, UpdateNotificationDTO } from "./notification.dto";

class NotificationService {
    private readonly _notificationRepository = new NotificationRepository();
    private readonly _userRepository = new UserRepository();
    private readonly _notificationPopulate = [
        { path: "recipientId", select: "username firstName lastName profilePicture" },
        { path: "createdBy", select: "username firstName lastName profilePicture" },
        { path: "readBy", select: "username firstName lastName profilePicture" },
    ];

    private assertNotificationId = (notificationId: string) => {
        if (!Types.ObjectId.isValid(notificationId)) throw new BadRequestException("Invalid notification ID");
    };

    private canReadNotification = (notification: INotification, user: IUser) => {
        return user.role === UserRole.admin || notification.audience === "all" || notification.recipientId?.toString() === user._id.toString();
    };

    private getRecipients = async (recipientId?: string) => {
        if (recipientId) {
            if (!Types.ObjectId.isValid(recipientId)) throw new BadRequestException("Invalid recipient ID");

            const recipient = await this._userRepository.exists({ _id: recipientId, isDeleted: { $ne: true } });
            if (!recipient) throw new NotFoundException("Recipient not found");
            return [recipient];
        }

        return await this._userRepository.find({ isDeleted: { $ne: true }, fcmTokens: { $exists: true, $ne: [] } }, "fcmTokens");
    };

    createNotification = async (createNotificationDTO: CreateNotificationDTO, admin: IUser) => {
        const recipients = await this.getRecipients(createNotificationDTO.recipientId);
        const notification = await this._notificationRepository.create({
            title: createNotificationDTO.title,
            body: createNotificationDTO.body,
            data: createNotificationDTO.data,
            recipientId: createNotificationDTO.recipientId ? new Types.ObjectId(createNotificationDTO.recipientId) : undefined,
            audience: createNotificationDTO.recipientId ? "user" : "all",
            createdBy: admin._id as unknown as Types.ObjectId,
            readBy: [],
        });

        const tokens = recipients.flatMap((recipient) => recipient.fcmTokens || []);
        const delivery = await FcmService.sendToTokens(tokens, {
            title: createNotificationDTO.title,
            body: createNotificationDTO.body,
            data: { ...createNotificationDTO.data, notificationId: notification._id.toString() },
        });

        return await this._notificationRepository.updateById(notification._id, { $set: { delivery } }, {
            new: true,
            populate: this._notificationPopulate,
        });
    };

    getNotifications = async (user: IUser) => {
        const filter = user.role === UserRole.admin
            ? { isDeleted: { $ne: true } }
            : {
                isDeleted: { $ne: true },
                $or: [{ audience: "all" }, { recipientId: user._id }],
            };

        return await this._notificationRepository.find(filter, {}, {
            populate: this._notificationPopulate,
            sort: { createdAt: -1 },
        });
    };

    getNotificationById = async (notificationId: string, user: IUser) => {
        this.assertNotificationId(notificationId);

        const notification = await this._notificationRepository.findOne({ _id: notificationId, isDeleted: { $ne: true } }, {}, {
            populate: this._notificationPopulate,
        });
        if (!notification) throw new NotFoundException("Notification not found");
        if (!this.canReadNotification(notification, user)) throw new UnauthorizedException("You are not authorized to view this notification");

        return notification;
    };

    updateNotification = async (notificationId: string, updateNotificationDTO: UpdateNotificationDTO) => {
        this.assertNotificationId(notificationId);

        const notification = await this._notificationRepository.exists({ _id: notificationId, isDeleted: { $ne: true } });
        if (!notification) throw new NotFoundException("Notification not found");

        if (updateNotificationDTO.recipientId) {
            const recipient = await this._userRepository.exists({ _id: updateNotificationDTO.recipientId, isDeleted: { $ne: true } });
            if (!recipient) throw new NotFoundException("Recipient not found");
        }

        const updateData = {
            ...updateNotificationDTO,
            audience: updateNotificationDTO.recipientId ? "user" : notification.audience,
            recipientId: updateNotificationDTO.recipientId ? new Types.ObjectId(updateNotificationDTO.recipientId) : notification.recipientId,
        };

        return await this._notificationRepository.updateById(new Types.ObjectId(notificationId), { $set: updateData }, {
            new: true,
            populate: this._notificationPopulate,
        });
    };

    markAsRead = async (notificationId: string, user: IUser) => {
        const notification = await this.getNotificationById(notificationId, user);
        await this._notificationRepository.updateById(notification._id, { $addToSet: { readBy: user._id } });
    };

    deleteNotification = async (notificationId: string) => {
        this.assertNotificationId(notificationId);

        const notification = await this._notificationRepository.exists({ _id: notificationId, isDeleted: { $ne: true } });
        if (!notification) throw new NotFoundException("Notification not found");

        await this._notificationRepository.updateById(new Types.ObjectId(notificationId), { $set: { isDeleted: true, deletedAt: new Date() } });
    };

    hardDeleteNotification = async (notificationId: string) => {
        this.assertNotificationId(notificationId);

        const notification = await this._notificationRepository.exists({ _id: notificationId });
        if (!notification) throw new NotFoundException("Notification not found");

        await this._notificationRepository.deleteById(new Types.ObjectId(notificationId));
    };
}

export default new NotificationService();
