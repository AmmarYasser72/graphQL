import { ValidationException } from "../../utils";

type SafeParseSchema<T> = {
    safeParse: (input: unknown) =>
        | { success: true; data: T }
        | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } };
};

export type ResolverMap = Record<string, unknown>;

export const mergeResolverMaps = (resolverMaps: ResolverMap[]): ResolverMap =>
    resolverMaps.reduce<ResolverMap>((mergedResolvers, resolverMap) => {
        for (const [typeName, fieldResolvers] of Object.entries(resolverMap)) {
            const existingResolvers = mergedResolvers[typeName];

            if (
                existingResolvers &&
                typeof existingResolvers === "object" &&
                !Array.isArray(existingResolvers) &&
                fieldResolvers &&
                typeof fieldResolvers === "object" &&
                !Array.isArray(fieldResolvers)
            ) {
                mergedResolvers[typeName] = {
                    ...existingResolvers,
                    ...fieldResolvers,
                };
                continue;
            }

            mergedResolvers[typeName] = fieldResolvers;
        }

        return mergedResolvers;
    }, {});

export const parseGraphqlInput = <T>(schema: SafeParseSchema<T>, input: unknown): T => {
    const result = schema.safeParse(input);

    if (!result.success) {
        throw new ValidationException(
            "Validation error",
            result.error.issues.map((issue) => ({
                path: issue.path.map(String).join("."),
                message: issue.message,
            })),
        );
    }

    return result.data;
};

export const toObjectIdString = (value: unknown): string => {
    if (!value) return "";
    if (typeof value === "string") return value;
    if (typeof value === "object" && "_id" in value) return toObjectIdString((value as { _id: unknown })._id);
    if (typeof (value as { toString?: unknown }).toString === "function") return (value as { toString: () => string }).toString();
    return String(value);
};

export const toIdList = (values: unknown[] | undefined): string[] => (values ?? []).map(toObjectIdString).filter(Boolean);

export const toDateString = (value: unknown): string | null => {
    if (!value) return null;
    if (value instanceof Date) return value.toISOString();

    const date = new Date(String(value));
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

export const toAttachment = (attachment: any) => ({
    id: toObjectIdString(attachment),
    url: attachment.url,
});

export const toReaction = (reaction: any) => ({
    userId: toObjectIdString(reaction.userId),
    reaction: reaction.reaction,
});

export const toUser = (user: any) => ({
    id: toObjectIdString(user),
    firstName: user.firstName,
    lastName: user.lastName ?? null,
    username: user.username ?? [user.firstName, user.lastName].filter(Boolean).join(" "),
    email: user.email,
    age: user.age ?? null,
    gender: user.gender ?? null,
    bio: user.bio ?? null,
    profilePicture: user.profilePicture ?? null,
    coverPicture: user.coverPicture ?? null,
    role: user.role,
    provider: user.provider,
    confirmed: user.confirmed,
    friends: toIdList(user.friends),
    blocked: toIdList(user.blocked),
    createdAt: toDateString(user.createdAt),
    updatedAt: toDateString(user.updatedAt),
});

export const isPopulatedDocument = (value: unknown): boolean =>
    Boolean(value && typeof value === "object" && "_id" in value && !("_bsontype" in value));
