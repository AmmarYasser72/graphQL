import { parseGraphqlInput, toUser } from "../../graphql/graphql.utils";
import { requireGraphqlAdmin, requireGraphqlAuth, type GraphqlContext } from "../../graphql/graphql.context";
import UserService from "../user.service";
import { fcmTokenSchema, updateProfileSchema } from "../user.validation";

interface IdArgs {
    id: string;
}

interface UserIdArgs {
    userId: string;
}

interface UpdateProfileArgs {
    input: Record<string, unknown>;
}

interface TokenArgs {
    token: string;
}

interface FriendArgs {
    friendId: string;
}

interface RequestArgs {
    requestId: string;
}

interface BlockArgs {
    blockedId: string;
}

export const userResolvers = {
    Query: {
        me: (_parent: unknown, _args: unknown, context: GraphqlContext) => toUser(requireGraphqlAuth(context)),
        users: async (_parent: unknown, _args: unknown, context: GraphqlContext) => {
            requireGraphqlAdmin(context);
            const users = await UserService.getUsers();

            return users.map(toUser);
        },
        user: async (_parent: unknown, { id }: IdArgs, context: GraphqlContext) => {
            requireGraphqlAuth(context);
            const user = await UserService.getUserById(id);

            return toUser(user);
        },
    },
    Mutation: {
        updateProfile: async (_parent: unknown, { input }: UpdateProfileArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            const updateProfileDTO = parseGraphqlInput(updateProfileSchema.body, input);
            const updatedUser = await UserService.updateProfile(user._id, updateProfileDTO);

            return toUser(updatedUser);
        },
        deleteProfile: async (_parent: unknown, _args: unknown, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            await UserService.deleteProfile(user._id);

            return { message: "Profile deleted successfully" };
        },
        hardDeleteUser: async (_parent: unknown, { userId }: UserIdArgs, context: GraphqlContext) => {
            requireGraphqlAdmin(context);
            await UserService.hardDeleteUser(userId);

            return { message: "User hard deleted successfully" };
        },
        addFcmToken: async (_parent: unknown, { token }: TokenArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            const { token: parsedToken } = parseGraphqlInput<{ token: string }>(fcmTokenSchema.body, { token });
            await UserService.addFcmToken(user._id, parsedToken);

            return { message: "FCM token added successfully" };
        },
        removeFcmToken: async (_parent: unknown, { token }: TokenArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            const { token: parsedToken } = parseGraphqlInput<{ token: string }>(fcmTokenSchema.body, { token });
            await UserService.removeFcmToken(user._id, parsedToken);

            return { message: "FCM token removed successfully" };
        },
        sendFriendRequest: async (_parent: unknown, { friendId }: FriendArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            await UserService.sendFriendRequest(user._id, friendId);

            return { message: "Friend request sent" };
        },
        acceptFriendRequest: async (_parent: unknown, { requestId }: RequestArgs, context: GraphqlContext) => {
            requireGraphqlAuth(context);
            await UserService.acceptFriendRequest(requestId);

            return { message: "Friend request accepted" };
        },
        rejectFriendRequest: async (_parent: unknown, { requestId }: RequestArgs, context: GraphqlContext) => {
            requireGraphqlAuth(context);
            await UserService.rejectFriendRequest(requestId);

            return { message: "Friend request rejected" };
        },
        removeFriend: async (_parent: unknown, { friendId }: FriendArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            await UserService.removeFriend(user._id, friendId);

            return { message: "Friend removed" };
        },
        blockUser: async (_parent: unknown, { blockedId }: BlockArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            await UserService.blockUser(user._id, blockedId);

            return { message: "User blocked" };
        },
        unblockUser: async (_parent: unknown, { blockedId }: BlockArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            await UserService.unblockUser(user._id, blockedId);

            return { message: "User unblocked" };
        },
    },
};
