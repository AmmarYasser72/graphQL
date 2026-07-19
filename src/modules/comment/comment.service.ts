import { ObjectId, Types } from "mongoose";
import { PostRepository, CommentRepository } from "../../db";
import { IComment, IUser, PostReaction, UserRole } from "../../shared";
import CommentFactory from "./comment.factory";
import { CreateCommentDto, UpdateCommentDto } from "./dtos";
import { BadRequestException, NotFoundException, UnauthorizedException } from "../../utils";

class CommentService {
    private readonly _postRepository = new PostRepository();
    private readonly _commentRepository = new CommentRepository();
    private readonly _commentFactory = new CommentFactory();
    private readonly _commentPopulate = [
        { path: "userId", select: "username firstName lastName profilePicture" },
        { path: "reactions.userId", select: "username firstName lastName profilePicture" },
        {
            path: "replies",
            match: { isDeleted: { $ne: true } },
            populate: [
                { path: "userId", select: "username firstName lastName profilePicture" },
                { path: "reactions.userId", select: "username firstName lastName profilePicture" },
            ],
        },
    ];

    /********************************* Create Comment *********************************/
    createComment = async (createCommentDto: CreateCommentDto, user: IUser, postId: string, commentId: string | undefined) => {
        // Validate post id
        if (!Types.ObjectId.isValid(postId)) throw new BadRequestException("Invalid post id");

        // Check if post exists
        const post = await this._postRepository.exists({ _id: postId, isDeleted: { $ne: true } });
        if (!post) throw new NotFoundException("Post not found");

        // Check if commentId is provided (reply to comment), if provided check if comment exists
        let parentComment: IComment | null = null;
        if (commentId) {
            // Validate parent comment id
            if (!Types.ObjectId.isValid(commentId)) throw new BadRequestException("Invalid comment id");
            // Check if parent comment exists
            parentComment = await this._commentRepository.exists({ _id: commentId, isDeleted: { $ne: true } });
            if (!parentComment) throw new NotFoundException("Parent comment not found");
            // Ensure the parent comment belongs to the same post
            if (parentComment.postId.toString() !== postId) throw new BadRequestException("Parent comment does not belong to the specified post");
        }

        // Send data to factory to create comment
        const comment: Partial<IComment> = await this._commentFactory.createComment(createCommentDto, user, postId, parentComment);

        // Send comment to repository to save it in DB
        const createdComment = await this._commentRepository.create(comment);
        return createdComment;
    };
    /********************************* Get Comments By Post *********************************/
    getCommentsByPostId = async (postId: string) => {
        if (!Types.ObjectId.isValid(postId)) throw new BadRequestException("Invalid post id");

        const post = await this._postRepository.exists({ _id: postId, isDeleted: { $ne: true } });
        if (!post) throw new NotFoundException("Post not found");

        return await this._commentRepository.find({ postId, parentId: { $exists: false }, isDeleted: { $ne: true } }, {}, {
            populate: this._commentPopulate,
            sort: { createdAt: -1 },
        });
    };
    /********************************* Get Comment By Id *********************************/
    getCommentById = async (id: string) => {
        // Validate comment id
        if (!Types.ObjectId.isValid(id)) throw new BadRequestException("Invalid comment id");

        // Check if comment exists
        const comment = await this._commentRepository.exists({ _id: id, isDeleted: { $ne: true } }, {}, { populate: this._commentPopulate });
        if (!comment) throw new NotFoundException("Comment not found");

        return comment;
    };
    /********************************* Toggle Reaction *********************************/
    toggleReaction = async (commentId: string, userId: string, reaction: PostReaction) => {
        if (!Types.ObjectId.isValid(commentId)) throw new BadRequestException("Invalid comment id");
        if (!Types.ObjectId.isValid(userId)) throw new BadRequestException("Invalid user id");
        if (!reaction) throw new BadRequestException("Reaction type is required");

        const comment = await this._commentRepository.exists({ _id: commentId, isDeleted: { $ne: true } });
        if (!comment) throw new NotFoundException("Comment not found");

        const existingUser = comment.reactions.findIndex((item) => item.userId.toString() === userId);

        if (existingUser === -1) {
            await this._commentRepository.addReaction({ commentId, userId, reaction });
            return "added";
        }

        if (comment.reactions[existingUser]?.reaction === reaction) {
            await this._commentRepository.removeReaction({ commentId, userId, reaction });
            return "removed";
        }

        await this._commentRepository.updateReaction({ commentId, userId, reaction });
        return "updated";
    };
    /********************************* Update Comment *********************************/
    updateComment = async (id: string, user: IUser, updateCommentDto: UpdateCommentDto) => {
        // Validate comment id
        if (!Types.ObjectId.isValid(id)) throw new BadRequestException("Invalid comment id");

        // Check if comment exists
        const comment = await this._commentRepository.exists({ _id: id, isDeleted: { $ne: true } });
        if (!comment) throw new NotFoundException("Comment not found");

        // Check if the user is the owner of the comment
        if (comment.userId.toString() !== user._id.toString() && user.role !== UserRole.admin) throw new UnauthorizedException("You are not authorized to update this comment");

        // Update the comment
        await this._commentRepository.updateById(new Types.ObjectId(id), { $set: updateCommentDto });
    };
    /********************************* Delete Comment *********************************/
    deleteComment = async (id: string, user: IUser) => {
        // Validate comment id
        if (!Types.ObjectId.isValid(id)) throw new BadRequestException("Invalid comment id");

        // Check if comment exists
        const comment = await this._commentRepository.exists({ _id: id, isDeleted: { $ne: true } });
        if (!comment) throw new NotFoundException("Comment not found");

        // Check if user is authorized to delete the comment
        if (comment.userId.toString() !== user._id.toString() && user.role !== UserRole.admin) throw new UnauthorizedException("You are not authorized to delete this comment");

        // Soft delete comment from DB
        await this._commentRepository.updateById(new Types.ObjectId(id), { $set: { isDeleted: true, deletedAt: new Date() } });
    };
    /********************************* Hard Delete Comment *********************************/
    hardDeleteComment = async (id: string, user: IUser) => {
        if (!Types.ObjectId.isValid(id)) throw new BadRequestException("Invalid comment id");

        const comment = await this._commentRepository.exists({ _id: id });
        if (!comment) throw new NotFoundException("Comment not found");

        if (comment.userId.toString() !== user._id.toString() && user.role !== UserRole.admin) throw new UnauthorizedException("You are not authorized to delete this comment");

        await this._commentRepository.deleteById(new Types.ObjectId(id));
    };
}

export default new CommentService();
