import { Types } from "mongoose";
import { CommentRepository, PostRepository, UserRepository } from '../../db';
import { PostReaction, IPost, IUser, UserRole } from "../../shared";
import { BadRequestException, NotFoundException, UnauthorizedException } from '../../utils';
import { CreatePostDTO, UpdatePostDTO } from "./post.dto";
import PostFactory from './post.factory';

class PostService {
    private readonly _postRepository = new PostRepository();
    private readonly _commentRepository = new CommentRepository();
    private readonly _userRepository = new UserRepository();
    private readonly _postFactory = new PostFactory();
    private readonly _postPopulate = [
        { path: "userId", select: "username firstName lastName profilePicture" },
        { path: "reactions.userId", select: "username firstName lastName profilePicture" },
        {
            path: "comments",
            match: { parentId: { $exists: false }, isDeleted: { $ne: true } },
            populate: [
                { path: "userId", select: "username firstName lastName profilePicture" },
                { path: "replies", match: { isDeleted: { $ne: true } }, populate: { path: "userId", select: "username firstName lastName profilePicture" } },
            ],
        },
    ];

    private normalizeUserIds = (users: any[] = []) => {
        return users.map((user) => user?._id || user);
    };

    /********************************* Create Post *********************************/
    createPost = async (createPostDTO: CreatePostDTO, user: IUser) => {
        const post = this._postFactory.createPost(createPostDTO, user);
        const createdPost: Partial<IPost> = await this._postRepository.create(post);
        return createdPost;
    };

    /********************************* Get Posts *********************************/
    getPosts = async () => {
        return await this._postRepository.find({ isDeleted: { $ne: true } }, {}, {
            populate: this._postPopulate,
            sort: { createdAt: -1 },
        });
    };

    /********************************* Get News Feed *********************************/
    getNewsFeed = async (user: IUser) => {
        const friendIds = this.normalizeUserIds(user.friends);
        const blockedIds = this.normalizeUserIds(user.blocked);

        return await this._postRepository.find({
            isDeleted: { $ne: true },
            userId: {
                $in: [user._id, ...friendIds],
                $nin: blockedIds,
            },
        }, {}, {
            populate: this._postPopulate,
            sort: { createdAt: -1 },
        });
    };

    /********************************* Get Profile Posts *********************************/
    getProfilePosts = async (profileUserId: string, viewer: IUser) => {
        if (!Types.ObjectId.isValid(profileUserId)) throw new BadRequestException("Invalid user ID");

        const profileUser = await this._userRepository.exists({ _id: profileUserId, isDeleted: { $ne: true } });
        if (!profileUser) throw new NotFoundException("User not found");

        const viewerBlockedIds = this.normalizeUserIds(viewer.blocked).map((id) => id.toString());
        const profileBlockedIds = this.normalizeUserIds(profileUser.blocked).map((id) => id.toString());
        if (viewerBlockedIds.includes(profileUserId) || profileBlockedIds.includes(viewer._id.toString())) {
            throw new UnauthorizedException("You are not authorized to view this profile");
        }

        return await this._postRepository.find({ userId: profileUserId, isDeleted: { $ne: true } }, {}, {
            populate: this._postPopulate,
            sort: { createdAt: -1 },
        });
    };

    /********************************* Get Dashboard *********************************/
    getDashboard = async () => {
        const [usersCount, postsCount, commentsCount, latestPosts] = await Promise.all([
            this._userRepository.countDocuments({ isDeleted: { $ne: true } }),
            this._postRepository.countDocuments({ isDeleted: { $ne: true } }),
            this._commentRepository.countDocuments({ isDeleted: { $ne: true } }),
            this._postRepository.find({ isDeleted: { $ne: true } }, {}, {
                populate: this._postPopulate,
                sort: { createdAt: -1 },
                limit: 10,
            }),
        ]);

        return {
            totals: {
                users: usersCount,
                posts: postsCount,
                comments: commentsCount,
            },
            latestPosts,
        };
    };

    /********************************* Get Post *********************************/
    getPost = async (postId: string) => {
        if (!Types.ObjectId.isValid(postId)) throw new NotFoundException("Invalid post id");

        const post: IPost | null = await this._postRepository.findOne(
            { _id: postId, isDeleted: { $ne: true } },
            {},
            {
                populate: this._postPopulate,
            },
        );
        if (!post) throw new NotFoundException("Post not found");

        return post;
    };

    /********************************* Toggle Reaction *********************************/
    toggleReaction = async (postId: string, userId: string, reaction: PostReaction) => {
        if (!Types.ObjectId.isValid(postId)) throw new NotFoundException("Invalid post id");
        if (!Types.ObjectId.isValid(userId)) throw new NotFoundException("Invalid user id");
        if (!reaction) throw new BadRequestException("Reaction type is required");

        const post = await this._postRepository.exists({ _id: postId, isDeleted: { $ne: true } });
        if (!post) throw new NotFoundException("Post not found");

        // Check if the user has already reacted with the same type
        const existingUser = post.reactions.findIndex((reaction) => {
            return reaction.userId.toString() == userId;
        });

        if (existingUser == -1) {
            // If the user did not react before, add the reaction
            await this._postRepository.addReaction({ postId, userId, reaction });
            return "added";
        } else {
            if (post.reactions[existingUser]?.reaction == reaction) {
                // If the user reacted before with the same type, remove the reaction
                await this._postRepository.removeReaction({ postId, userId, reaction });
                return "removed";
            } else {
                // If the user reacted before with a different type, update the reaction
                await this._postRepository.updateReaction({ postId, userId, reaction });
                return "updated";
            }
        }
    };

    /********************************* Update Post *********************************/
    updatePost = async (postId: string, user: IUser, updatePostDTO: UpdatePostDTO) => {
        // Validate post id
        if (!Types.ObjectId.isValid(postId)) throw new BadRequestException("Invalid post id");

        // Check if post exists
        const post = await this._postRepository.exists({ _id: postId, isDeleted: { $ne: true } });
        if (!post) throw new NotFoundException("Post not found");

        // Check if the user is the owner of the post
        if (post.userId.toString() !== user._id.toString() && user.role !== UserRole.admin) throw new UnauthorizedException("You are not authorized to update this post");

        // Update the post
        await this._postRepository.updateById(new Types.ObjectId(postId), { $set: updatePostDTO });
    };

    /********************************* Delete Post *********************************/
    deletePost = async (postId: string, user: IUser) => {
        // Validate post id
        if (!Types.ObjectId.isValid(postId)) throw new BadRequestException("Invalid post id");

        // Check if post exists
        const post = await this._postRepository.exists({ _id: postId, isDeleted: { $ne: true } });
        if (!post) throw new NotFoundException("Post not found");

        // Check if the user is the owner of the post
        if (post.userId.toString() !== user._id.toString() && user.role !== UserRole.admin) throw new UnauthorizedException("You are not authorized to delete this post");

        // Soft delete the post
        await this._postRepository.updateById(new Types.ObjectId(postId), { $set: { isDeleted: true, deletedAt: new Date() } });
    };

    /********************************* Hard Delete Post *********************************/
    hardDeletePost = async (postId: string, user: IUser) => {
        if (!Types.ObjectId.isValid(postId)) throw new BadRequestException("Invalid post id");

        const post = await this._postRepository.exists({ _id: postId });
        if (!post) throw new NotFoundException("Post not found");

        if (post.userId.toString() !== user._id.toString() && user.role !== UserRole.admin) throw new UnauthorizedException("You are not authorized to delete this post");

        await this._postRepository.deleteById(new Types.ObjectId(postId));
    };
}

export default new PostService();
