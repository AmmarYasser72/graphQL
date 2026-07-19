import { Router } from "express";
import CommentController from "./comment.controller";
import { isAuthenticated, validation } from "../../middlewares";
import { commentIdParamSchema, commentReactionSchema, createCommentSchema, replyParamSchema, updateCommentSchema } from "./comment.validation";

const router = Router({ mergeParams: true });

router.get("/", CommentController.getCommentsByPostId);
router.post("/", isAuthenticated, validation(createCommentSchema), CommentController.createComment);
router.post("/:commentId", isAuthenticated, validation({ ...replyParamSchema, ...createCommentSchema }), CommentController.createComment);
router.patch("/reaction/:id", isAuthenticated, validation(commentReactionSchema), CommentController.toggleReaction);
router.get("/:id", validation(commentIdParamSchema), CommentController.getCommentById);
router.put("/:id", isAuthenticated, validation({ ...commentIdParamSchema, ...updateCommentSchema }), CommentController.updateComment);
router.delete("/:id/hard", isAuthenticated, validation(commentIdParamSchema), CommentController.hardDeleteComment);
router.delete("/:id", isAuthenticated, validation(commentIdParamSchema), CommentController.deleteComment);

export default router;
