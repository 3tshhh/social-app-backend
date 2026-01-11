import { MessagesModel } from "../Models/messages.model";
import { BaseRepository } from "./base.repository";

export class MessagesRepository extends BaseRepository<any> {
    constructor() {
        super(MessagesModel)
    }
}