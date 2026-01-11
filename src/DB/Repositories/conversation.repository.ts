import { conversationModel } from "../Models/converstions.model";
import { BaseRepository } from "./base.repository";



export class ConversationRepository extends BaseRepository<any> {
    constructor() {
        super(conversationModel)
    }
}