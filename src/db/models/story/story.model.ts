import { model, models } from "mongoose";
import { IStory } from "../../../shared";
import { storySchema } from "./story.schema";

export const Story = models.Story || model<IStory>("Story", storySchema);
