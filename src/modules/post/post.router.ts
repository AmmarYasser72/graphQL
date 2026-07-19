import { Router } from "express";
import PostController from "./post.controller";
import { isAdmin, isAuthenticated, validation } from "../../middlewares";
import { createPostSchema, postIdParamSchema, postReactionSchema, profilePostsParamSchema, updatePostSchema } from "./post.validation";
import { commentRouter } from "../comment";

const router = Router();

router.get("/dashboard", isAuthenticated, isAdmin, PostController.getDashboard);
router.get("/news-feed", isAuthenticated, PostController.getNewsFeed);
router.get("/profile/:userId", isAuthenticated, validation(profilePostsParamSchema), PostController.getProfilePosts);
router.get("/", isAuthenticated, PostController.getPosts);
router.post("/", isAuthenticated, validation(createPostSchema), PostController.createPost);
router.patch("/reaction/:postId", isAuthenticated, validation(postReactionSchema), PostController.toggleReaction);
router.get("/:postId", validation(postIdParamSchema), PostController.getPost);
router.put("/:postId", isAuthenticated, validation({ ...postIdParamSchema, ...updatePostSchema }), PostController.updatePost);
router.delete("/:postId/hard", isAuthenticated, validation(postIdParamSchema), PostController.hardDeletePost);
router.delete("/:postId", isAuthenticated, validation(postIdParamSchema), PostController.deletePost);
router.use("/:postId/comment", validation(postIdParamSchema), commentRouter);

export default router;
