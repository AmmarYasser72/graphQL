import { isPopulatedDocument, parseGraphqlInput, toAttachment, toDateString, toIdList, toObjectIdString, toUser } from "../../graphql/graphql.utils";
import { requireGraphqlAuth, type GraphqlContext } from "../../graphql/graphql.context";
import StoryService from "../story.service";
import { createStorySchema } from "../story.validation";

interface StoryIdArgs {
    storyId: string;
}

interface IdArgs {
    id: string;
}

interface ProfileStoriesArgs {
    userId: string;
}

interface CreateStoryArgs {
    input: Record<string, unknown>;
}

export const storyResolvers = {
    Story: {
        id: (story: any) => toObjectIdString(story),
        userId: (story: any) => toObjectIdString(story.userId),
        user: (story: any) => (isPopulatedDocument(story.userId) ? toUser(story.userId) : null),
        attachments: (story: any) => (story.attachments ?? []).map(toAttachment),
        viewers: (story: any) => toIdList(story.viewers),
        expiresAt: (story: any) => toDateString(story.expiresAt),
        createdAt: (story: any) => toDateString(story.createdAt),
        updatedAt: (story: any) => toDateString(story.updatedAt),
    },
    Query: {
        storyFeed: async (_parent: unknown, _args: unknown, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            return await StoryService.getStoryFeed(user);
        },
        profileStories: async (_parent: unknown, { userId }: ProfileStoriesArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            return await StoryService.getProfileStories(userId, user);
        },
        story: async (_parent: unknown, { id }: IdArgs, context: GraphqlContext) => {
            requireGraphqlAuth(context);
            return await StoryService.getStoryById(id);
        },
    },
    Mutation: {
        createStory: async (_parent: unknown, { input }: CreateStoryArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            const createStoryDTO = parseGraphqlInput(createStorySchema.body, input);

            return await StoryService.createStory(createStoryDTO, user);
        },
        viewStory: async (_parent: unknown, { storyId }: StoryIdArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            await StoryService.viewStory(storyId, user);

            return { message: "Story viewed successfully" };
        },
        deleteStory: async (_parent: unknown, { storyId }: StoryIdArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            await StoryService.deleteStory(storyId, user);

            return { message: "Story deleted successfully" };
        },
        hardDeleteStory: async (_parent: unknown, { storyId }: StoryIdArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            await StoryService.hardDeleteStory(storyId, user);

            return { message: "Story hard deleted successfully" };
        },
    },
};
