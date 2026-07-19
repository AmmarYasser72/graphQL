import { Request, Response } from "express";
import StoryService from "./story.service";
import { CreateStoryDTO } from "./story.dto";

class StoryController {
    createStory = async (req: Request, res: Response) => {
        const createStoryDTO: CreateStoryDTO = req.body;
        const story = await StoryService.createStory(createStoryDTO, req.user!);
        res.status(201).json({ message: "Story created successfully", story });
    };

    getStoryFeed = async (req: Request, res: Response) => {
        const stories = await StoryService.getStoryFeed(req.user!);
        res.status(200).json({ stories });
    };

    getProfileStories = async (req: Request, res: Response) => {
        const stories = await StoryService.getProfileStories(req.params.userId!, req.user!);
        res.status(200).json({ stories });
    };

    getStoryById = async (req: Request, res: Response) => {
        const story = await StoryService.getStoryById(req.params.storyId!);
        res.status(200).json({ story });
    };

    viewStory = async (req: Request, res: Response) => {
        await StoryService.viewStory(req.params.storyId!, req.user!);
        res.status(200).json({ message: "Story viewed successfully" });
    };

    deleteStory = async (req: Request, res: Response) => {
        await StoryService.deleteStory(req.params.storyId!, req.user!);
        res.status(200).json({ message: "Story deleted successfully" });
    };

    hardDeleteStory = async (req: Request, res: Response) => {
        await StoryService.hardDeleteStory(req.params.storyId!, req.user!);
        res.status(200).json({ message: "Story hard deleted successfully" });
    };
}

export default new StoryController();
