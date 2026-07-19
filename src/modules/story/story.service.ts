import { Types } from "mongoose";
import { StoryRepository, UserRepository } from "../../db";
import { IStory, IUser, UserRole } from "../../shared";
import { BadRequestException, NotFoundException, UnauthorizedException } from "../../utils";
import { CreateStoryDTO } from "./story.dto";

class StoryService {
    private readonly _storyRepository = new StoryRepository();
    private readonly _userRepository = new UserRepository();
    private readonly _storyPopulate = [
        { path: "userId", select: "username firstName lastName profilePicture" },
        { path: "viewers", select: "username firstName lastName profilePicture" },
    ];

    private normalizeUserIds = (users: any[] = []) => users.map((user) => user?._id || user);

    private activeFilter = () => ({
        isDeleted: { $ne: true },
        expiresAt: { $gt: new Date() },
    });

    createStory = async (createStoryDTO: CreateStoryDTO, user: IUser): Promise<IStory> => {
        return await this._storyRepository.create({
            ...createStoryDTO,
            userId: user._id,
            viewers: [],
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        }) as unknown as IStory;
    };

    getStoryFeed = async (user: IUser) => {
        const friendIds = this.normalizeUserIds(user.friends);
        const blockedIds = this.normalizeUserIds(user.blocked);

        return await this._storyRepository.find({
            ...this.activeFilter(),
            userId: {
                $in: [user._id, ...friendIds],
                $nin: blockedIds,
            },
        }, {}, {
            populate: this._storyPopulate,
            sort: { createdAt: -1 },
        });
    };

    getProfileStories = async (profileUserId: string, viewer: IUser) => {
        if (!Types.ObjectId.isValid(profileUserId)) throw new BadRequestException("Invalid user ID");

        const profileUser = await this._userRepository.exists({ _id: profileUserId, isDeleted: { $ne: true } });
        if (!profileUser) throw new NotFoundException("User not found");

        const viewerBlockedIds = this.normalizeUserIds(viewer.blocked).map((id) => id.toString());
        const profileBlockedIds = this.normalizeUserIds(profileUser.blocked).map((id) => id.toString());
        if (viewerBlockedIds.includes(profileUserId) || profileBlockedIds.includes(viewer._id.toString())) {
            throw new UnauthorizedException("You are not authorized to view this profile");
        }

        return await this._storyRepository.find({ ...this.activeFilter(), userId: profileUserId }, {}, {
            populate: this._storyPopulate,
            sort: { createdAt: -1 },
        });
    };

    getStoryById = async (storyId: string) => {
        if (!Types.ObjectId.isValid(storyId)) throw new BadRequestException("Invalid story ID");

        const story = await this._storyRepository.findOne({ _id: storyId, ...this.activeFilter() }, {}, {
            populate: this._storyPopulate,
        });
        if (!story) throw new NotFoundException("Story not found");

        return story;
    };

    viewStory = async (storyId: string, user: IUser) => {
        if (!Types.ObjectId.isValid(storyId)) throw new BadRequestException("Invalid story ID");

        const story = await this._storyRepository.exists({ _id: storyId, ...this.activeFilter() });
        if (!story) throw new NotFoundException("Story not found");

        await this._storyRepository.updateById(new Types.ObjectId(storyId), { $addToSet: { viewers: user._id } });
    };

    deleteStory = async (storyId: string, user: IUser) => {
        if (!Types.ObjectId.isValid(storyId)) throw new BadRequestException("Invalid story ID");

        const story = await this._storyRepository.exists({ _id: storyId, ...this.activeFilter() });
        if (!story) throw new NotFoundException("Story not found");

        if (story.userId.toString() !== user._id.toString() && user.role !== UserRole.admin) throw new UnauthorizedException("You are not authorized to delete this story");

        await this._storyRepository.updateById(new Types.ObjectId(storyId), { $set: { isDeleted: true, deletedAt: new Date() } });
    };

    hardDeleteStory = async (storyId: string, user: IUser) => {
        if (!Types.ObjectId.isValid(storyId)) throw new BadRequestException("Invalid story ID");

        const story = await this._storyRepository.exists({ _id: storyId });
        if (!story) throw new NotFoundException("Story not found");

        if (story.userId.toString() !== user._id.toString() && user.role !== UserRole.admin) throw new UnauthorizedException("You are not authorized to delete this story");

        await this._storyRepository.deleteById(new Types.ObjectId(storyId));
    };
}

export default new StoryService();
