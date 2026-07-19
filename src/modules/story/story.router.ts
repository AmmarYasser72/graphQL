import { Router } from "express";
import { isAuthenticated, validation } from "../../middlewares";
import StoryController from "./story.controller";
import { createStorySchema, storyIdParamSchema, storyProfileParamSchema } from "./story.validation";

const router = Router({ caseSensitive: true, strict: true });

router.get("/feed", isAuthenticated, StoryController.getStoryFeed);
router.get("/profile/:userId", isAuthenticated, validation(storyProfileParamSchema), StoryController.getProfileStories);
router.post("/", isAuthenticated, validation(createStorySchema), StoryController.createStory);
router.patch("/:storyId/view", isAuthenticated, validation(storyIdParamSchema), StoryController.viewStory);
router.get("/:storyId", isAuthenticated, validation(storyIdParamSchema), StoryController.getStoryById);
router.delete("/:storyId/hard", isAuthenticated, validation(storyIdParamSchema), StoryController.hardDeleteStory);
router.delete("/:storyId", isAuthenticated, validation(storyIdParamSchema), StoryController.deleteStory);

export default router;
