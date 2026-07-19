import { IStory } from "../../shared";
import { Story } from "../models";
import { AbstractRepository } from "./abstract.repository";

export class StoryRepository extends AbstractRepository<IStory> {
    constructor() {
        super(Story);
    }
}
