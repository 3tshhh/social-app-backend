import mongoose from "mongoose"
import { IExtendedModel, IPost } from "../../Common"
import mongoosePaginate from "mongoose-paginate-v2"

const postSchema = new mongoose.Schema<IPost>({
    description: String,
    attachments: [String],
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    allowComments: {
        type: Boolean,
        default: true
    },
    tags: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    ]
},
{
    timestamps: true,
    toJSON: {
        virtuals: true
    },
    toObject: {
        virtuals: true
    }
})
postSchema.plugin(mongoosePaginate)

postSchema.virtual('comments', {
    ref: 'Comment',
    localField: '_id',
    foreignField: 'refId'
})

export const PostModel = mongoose.model<IPost, IExtendedModel<IPost>>('Post', postSchema)
