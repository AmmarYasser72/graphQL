import { INotification } from "../../shared";
import { Notification } from "../models";
import { AbstractRepository } from "./abstract.repository";

export class NotificationRepository extends AbstractRepository<INotification> {
    constructor() {
        super(Notification);
    }
}
