import { Request, Response } from "express";
import { CreateCommentDto, UpdateCommentDto } from "./dtos";
import CommentService from "./comment.service";
import { PostReaction } from "../../shared";

class CommentController {
    /********************************* Create Comment *********************************/
    createComment = async (req: Request, res: Response) => {
        const createCommentDTO: CreateCommentDto = req.body;
        const postId: string = req.params.postId!;
        const commentId: string | undefined = req.params.commentId;
        const comment = await CommentService.createComment(createCommentDTO, req.user!, postId, commentId);
        res.status(201).json({ message: "Comment created successfully", comment });
    };
    /********************************* Get Comments By Post *********************************/
    getCommentsByPostId = async (req: Request, res: Response) => {
        const postId: string = req.params.postId!;
        const comments = await CommentService.getCommentsByPostId(postId);
        res.status(200).json({ message: "Comments fetched successfully", comments });
    };
    /********************************* Get Comment By Id *********************************/
    getCommentById = async (req: Request, res: Response) => {
        const id: string = req.params.id!;
        const comment = await CommentService.getCommentById(id);
        res.status(200).json({ message: "Comment fetched successfully", comment });
    };
    /********************************* Toggle Reaction *********************************/
    toggleReaction = async (req: Request, res: Response) => {
        const id: string = req.params.id!;
        const userId: string = req.user!._id.toString();
        const reaction: PostReaction = req.body.reaction;
        const status = await CommentService.toggleReaction(id, userId, reaction);
        res.status(200).json({ message: `Reaction ${status} successfully` });
    };
    /********************************* Update Comment *********************************/
    updateComment = async (req: Request, res: Response) => {
        const id: string = req.params.id!;
        const updateCommentDTO: UpdateCommentDto = req.body;
        await CommentService.updateComment(id, req.user!, updateCommentDTO);
        res.status(200).json({ message: "Comment updated successfully" });
    };
    /********************************* Delete Comment *********************************/
    deleteComment = async (req: Request, res: Response) => {
        const id: string = req.params.id!;
        await CommentService.deleteComment(id, req.user!);
        res.status(200).json({ message: "Comment deleted successfully" });
    };
    /********************************* Hard Delete Comment *********************************/
    hardDeleteComment = async (req: Request, res: Response) => {
        const id: string = req.params.id!;
        await CommentService.hardDeleteComment(id, req.user!);
        res.status(200).json({ message: "Comment hard deleted successfully" });
    };
}

export default new CommentController();
