import { parseGraphqlInput, toDateString, toIdList, toObjectIdString } from "../../graphql/graphql.utils";
import { requireGraphqlAdmin, requireGraphqlAuth, type GraphqlContext } from "../../graphql/graphql.context";
import NotificationService from "../notification.service";
import { createNotificationSchema, updateNotificationSchema } from "../notification.validation";

interface IdArgs {
    id: string;
}

interface NotificationIdArgs {
    notificationId: string;
}

interface CreateNotificationArgs {
    input: Record<string, unknown>;
}

interface UpdateNotificationArgs extends NotificationIdArgs {
    input: Record<string, unknown>;
}

export const notificationResolvers = {
    Notification: {
        id: (notification: any) => toObjectIdString(notification),
        recipientId: (notification: any) => (notification.recipientId ? toObjectIdString(notification.recipientId) : null),
        createdBy: (notification: any) => toObjectIdString(notification.createdBy),
        readBy: (notification: any) => toIdList(notification.readBy),
        createdAt: (notification: any) => toDateString(notification.createdAt),
        updatedAt: (notification: any) => toDateString(notification.updatedAt),
    },
    Query: {
        notifications: async (_parent: unknown, _args: unknown, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            return await NotificationService.getNotifications(user);
        },
        notification: async (_parent: unknown, { id }: IdArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            return await NotificationService.getNotificationById(id, user);
        },
    },
    Mutation: {
        createNotification: async (_parent: unknown, { input }: CreateNotificationArgs, context: GraphqlContext) => {
            const admin = requireGraphqlAdmin(context);
            const createNotificationDTO = parseGraphqlInput(createNotificationSchema.body, input);

            return await NotificationService.createNotification(createNotificationDTO, admin);
        },
        updateNotification: async (_parent: unknown, { notificationId, input }: UpdateNotificationArgs, context: GraphqlContext) => {
            requireGraphqlAdmin(context);
            const updateNotificationDTO = parseGraphqlInput(updateNotificationSchema.body, input);

            return await NotificationService.updateNotification(notificationId, updateNotificationDTO);
        },
        markNotificationAsRead: async (_parent: unknown, { notificationId }: NotificationIdArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            await NotificationService.markAsRead(notificationId, user);

            return { message: "Notification marked as read" };
        },
        deleteNotification: async (_parent: unknown, { notificationId }: NotificationIdArgs, context: GraphqlContext) => {
            requireGraphqlAdmin(context);
            await NotificationService.deleteNotification(notificationId);

            return { message: "Notification deleted successfully" };
        },
        hardDeleteNotification: async (_parent: unknown, { notificationId }: NotificationIdArgs, context: GraphqlContext) => {
            requireGraphqlAdmin(context);
            await NotificationService.hardDeleteNotification(notificationId);

            return { message: "Notification hard deleted successfully" };
        },
    },
};
