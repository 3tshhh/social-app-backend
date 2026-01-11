import { Document, PaginateModel, Types } from "mongoose";


// Extend types for the combined model
export interface IExtendedModel<T> extends PaginateModel<T> {
}


export interface IPost extends Document<Types.ObjectId> {
    description: string,
    attachments: string[]
    ownerId: Types.ObjectId
    allowComments: boolean
    tags: Types.ObjectId[]
}