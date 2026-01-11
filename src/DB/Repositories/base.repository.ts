import { DeleteResult, FilterQuery, Model, ProjectionType, QueryOptions, Types, UpdateQuery } from "mongoose";


export abstract class BaseRepository<T> {

    constructor(private model: Model<T>) { }

    async createNewDocument(document: Partial<T>) {
        return await this.model.create(document)
    }

    async findOnDocument(filters: FilterQuery<T>, projection?: ProjectionType<T>, options?: QueryOptions<T>): Promise<T | null> {
        return await this.model.findOne(filters, projection, options)
    }

    async findDocumentById(id: Types.ObjectId, projection?: ProjectionType<T>, options?: QueryOptions<T>): Promise<T | null> {
        return await this.model.findById(id, projection, options)
    }

    async findDocuments(filters: FilterQuery<T> = {}, projection?: ProjectionType<T>, options?: QueryOptions<T>): Promise<T[] | []> {
        return await this.model.find(filters, projection, options)
    }

    async deleteByIdDocument(id: Types.ObjectId) {
        return await this.model.findByIdAndDelete(id)
    }

    async updateOneDocument(filters: FilterQuery<T>, updatedObject: UpdateQuery<T>, options?: QueryOptions<T>) {
        return await this.model.findOneAndUpdate(filters, updatedObject, options)
    }

    async deleteMultipleDocuments(filters: FilterQuery<T>): Promise<DeleteResult> {
        return await this.model.deleteMany(filters)
    }

    async countDocuments(filters: FilterQuery<T>): Promise<number> {
        return await this.model.countDocuments(filters)
    }


    updateMultipleDocuments() { }

    deleteOneDocument() { }

    findAndUpdateDocument() { }

    findAndDeleteDocument() { }

}