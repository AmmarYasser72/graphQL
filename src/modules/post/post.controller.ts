import { CreatePostDTO, UpdatePostDTO } from "./post.dto";
import { Request, Response } from "express";
import PostService from "./post.service";
import { PostReaction, IPost } from "../../shared";

class PostController {
    /********************************* Create Post *********************************/
    createPost = async (req: Request, res: Response) => {
        const createPostDTO: CreatePostDTO = req.body;
        const post = await PostService.createPost(createPostDTO, req.user!);
        return res.status(201).json({ message: "Post created successfully", post });
    };

    /********************************* Get Posts *********************************/
    getPosts = async (req: Request, res: Response) => {
        const posts = await PostService.getPosts();
        return res.status(200).json({ posts });
    };

    /********************************* Get News Feed *********************************/
    getNewsFeed = async (req: Request, res: Response) => {
        const posts = await PostService.getNewsFeed(req.user!);
        return res.status(200).json({ posts });
    };

    /********************************* Get Profile Posts *********************************/
    getProfilePosts = async (req: Request, res: Response) => {
        const userId: string = req.params.userId!;
        const posts = await PostService.getProfilePosts(userId, req.user!);
        return res.status(200).json({ posts });
    };

    /********************************* Get Dashboard *********************************/
    getDashboard = async (req: Request, res: Response) => {
        const dashboard = await PostService.getDashboard();
        return res.status(200).json({ dashboard });
    };

    /********************************* Get Post *********************************/
    getPost = async (req: Request, res: Response) => {
        const id: string = req.params.postId!;
        const post: IPost = await PostService.getPost(id);
        return res.status(200).json({ post });
    };

    /********************************* Toggle Reaction *********************************/
    toggleReaction = async (req: Request, res: Response) => {
        const postId: string = req.params.postId!;
        const userId: string = req.user!._id.toString();
        const reaction: PostReaction = req.body.reaction;
        const status = await PostService.toggleReaction(postId, userId, reaction);
        return res.status(200).json({ message: `Reaction ${status} successfully` });
    };

    /********************************* Update Post *********************************/
    updatePost = async (req: Request, res: Response) => {
        const id: string = req.params.postId!;
        const updatePostDTO: UpdatePostDTO = req.body;
        await PostService.updatePost(id, req.user!, updatePostDTO);
        return res.status(200).json({ message: "Post updated successfully" });
    };

    /********************************* Delete Post *********************************/
    deletePost = async (req: Request, res: Response) => {
        const id: string = req.params.postId!;
        await PostService.deletePost(id, req.user!);
        return res.status(200).json({ message: "Post deleted successfully" });
    };

    /********************************* Hard Delete Post *********************************/
    hardDeletePost = async (req: Request, res: Response) => {
        const id: string = req.params.postId!;
        await PostService.hardDeletePost(id, req.user!);
        return res.status(200).json({ message: "Post hard deleted successfully" });
    };
}

export default new PostController();
