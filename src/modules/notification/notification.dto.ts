export interface CreateNotificationDTO {
    title: string;
    body: string;
    data?: Record<string, unknown>;
    recipientId?: string;
}

export type UpdateNotificationDTO = Partial<CreateNotificationDTO>;
