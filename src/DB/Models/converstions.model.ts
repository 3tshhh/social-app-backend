import mongoose from "mongoose";
import { ConversationEnum } from "../../Common";

const conversationSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ConversationEnum,
        default: ConversationEnum.DIRECT
    },
    name: String,
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
})

export const conversationModel = mongoose.model('Conversations', conversationSchema)
