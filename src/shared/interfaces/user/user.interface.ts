import { ObjectId } from "mongoose";
import { UserGender, UserProvider, UserRole } from "../../enums";

export interface IUser {
    _id: ObjectId;
    firstName: string;
    lastName?: string;
    username?: string;
    email: string;
    password: string;
    age?: number;
    gender?: UserGender;
    bio?: string;
    profilePicture?: string;
    coverPicture?: string;
    role: UserRole;
    provider: UserProvider;
    confirmed: boolean;
    isDeleted: boolean;
    deletedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
    otp?: string;
    otpExpiration?: Date;
    friends: ObjectId[];
    blocked: ObjectId[];
    fcmTokens: string[];
}
