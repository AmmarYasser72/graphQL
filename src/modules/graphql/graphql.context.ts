import { type Request } from "express";

import { devConfig } from "../../config/dev.config";
import { UserRepository } from "../../db";
import { BadRequestException, ForbiddenException, NotFoundException, verifyToken } from "../../utils";
import { type IUser, UserRole } from "../../shared";

export interface GraphqlContext {
    user: IUser | null;
}

const getDecodedUserId = (decoded: unknown): string | undefined => {
    if (!decoded || typeof decoded !== "object") return undefined;

    const payload = decoded as { id?: unknown; sub?: unknown };
    return typeof payload.id === "string" ? payload.id : typeof payload.sub === "string" ? payload.sub : undefined;
};

const getUserFromAuthorization = async (authorization?: string): Promise<IUser | null> => {
    if (!authorization) return null;

    const [prefix, token, extra] = authorization.split(" ");
    if (!prefix || !token || extra) throw new BadRequestException("Invalid authorization token format");

    const normalizedPrefix = prefix.toLowerCase();
    const key = normalizedPrefix === "admin" ? devConfig.ADMIN_ACCESS_JWT_SECRET : devConfig.USER_ACCESS_JWT_SECRET;

    if (normalizedPrefix !== "bearer" && normalizedPrefix !== "admin") throw new BadRequestException("Invalid authorization token prefix");
    if (!key) throw new BadRequestException("Authorization secret is not configured");

    let decoded: unknown;
    try {
        decoded = verifyToken({ token, key });
    } catch {
        throw new BadRequestException("Invalid authorization token");
    }

    const userId = getDecodedUserId(decoded);
    if (!userId) throw new BadRequestException("Invalid authorization token");

    const userRepository = new UserRepository();
    const user = await userRepository.exists(
        { _id: userId, isDeleted: { $ne: true } },
        {},
        { populate: [{ path: "friends", select: "username firstName lastName profilePicture" }] },
    );

    if (!user) throw new NotFoundException("User not found");

    return user as unknown as IUser;
};

export const buildGraphqlContext = async ({ req }: { req: Request }): Promise<GraphqlContext> => ({
    user: await getUserFromAuthorization(req.headers.authorization),
});

export const requireGraphqlAuth = (context: GraphqlContext): IUser => {
    if (!context.user) throw new NotFoundException("Authorization token is missing");

    return context.user;
};

export const requireGraphqlAdmin = (context: GraphqlContext): IUser => {
    const user = requireGraphqlAuth(context);

    if (user.role !== UserRole.admin) throw new ForbiddenException("Admin access only");

    return user;
};
