import { Request, Response } from "express";
import { BadRequestException, S3ClientService } from "../../../Utils";
import { FriendShipStatusEnum, IFriendShip, IRequest, IUser } from "../../../Common";
import { SuccessResponse } from "../../../Utils/Response/response-helper.utils";
import { ConversationRepository, FriendShipRepository, UserRepository } from "../../../DB/Repositories";
import { UserModel } from "../../../DB/Models";
import { FilterQuery, Types } from "mongoose";

export class ProfileService {

    private s3Client = new S3ClientService()
    private userRepo = new UserRepository()
    private friendShipRepo = new FriendShipRepository()
    private conversationRepo = new ConversationRepository()

    uploadProfilePicture = async (req: Request, res: Response) => {
        const { file } = req
        const { user } = (req as IRequest).loggedInUser

        if (!file) throw new BadRequestException('Please upload a file')

        const { key, url } = await this.s3Client.uploadFileOnS3(file, `${user._id}/profile`)

        user.profilePicture = key
        await user.save()

        res.json(SuccessResponse('Profile picture uploaded successfully', 200, { key, url }))
    }

    renewSignedUrl = async (req: Request, res: Response) => {
        const { user } = (req as IRequest).loggedInUser
        const { key, keyType }: { key: string, keyType: 'profilePicture' | 'coverPicture' } = req.body

        if (user[keyType] !== key) throw new BadRequestException('Invalid key')

        const url = await this.s3Client.getFileWithSignedUrl(key)
        res.json(SuccessResponse<unknown>('Signed url renewed successfully', 200, { key, url }))
    }

    deleteAccount = async (req: Request, res: Response) => {

        const { user: { _id } } = (req as IRequest).loggedInUser

        const deletedDocument = await this.userRepo.deleteByIdDocument(_id as Types.ObjectId)
        if (!deletedDocument) throw new BadRequestException('User not found')

        res.json(SuccessResponse<unknown>('Account deleted successfully', 200))
    }

    updateProfile = async (req: Request, res: Response) => {
        const { user: { _id } } = (req as IRequest).loggedInUser
        const { firstName, lastName, email, password, gender, phoneNumber, DOB }: IUser = req.body

        await this.userRepo.updateOneDocument(
            { _id, email },
            { $set: { firstName, lastName, password, gender, phoneNumber, DOB } },
            { new: true }
        )

        res.json(SuccessResponse<IUser>('Profile updated successfully', 200))
    }

    getProfile = async (req: Request, res: Response) => {
        const { user: { _id } } = (req as IRequest).loggedInUser
        const user = await this.userRepo.findDocumentById(_id as Types.ObjectId)
        if (!user) throw new BadRequestException('User not found')
        res.json(SuccessResponse<IUser>('Profile fetched successfully', 200, user))
    }

    listUsers = async (req: Request, res: Response) => {
        const users = await this.userRepo.findDocuments()
        res.json(SuccessResponse<IUser[]>('Profile fetched successfully', 200, users))
    }

    uploadCoverPicture = async (req: Request, res: Response) => {
        const { file } = req
        const { user } = (req as IRequest).loggedInUser
        if (!file) throw new BadRequestException('Please upload a file')

        const { key, url } = await this.s3Client.uploadFileOnS3(file, `${user._id}/cover`)

        user.coverPicture?.push(key)
        await user.save()
        res.json(SuccessResponse<unknown>('Cover picture uploaded successfully', 200, { key, url }))
    }


    // Send friend ship 
    sendFriendShipRequest = async (req: Request, res: Response) => {
        const { user: { _id } } = (req as IRequest).loggedInUser   // amira

        const { requestToId } = req.body  // samar


        const user = await this.userRepo.findDocumentById(requestToId)
        if (!user) throw new BadRequestException('User not found')

        this.friendShipRepo.createNewDocument({ requestFromId: _id, requestToId })

        res.json(SuccessResponse<unknown>('Friend ship request sent successfully', 200))

    }


    // list requests
    listRequests = async (req: Request, res: Response) => {
        const { user: { _id } } = (req as IRequest).loggedInUser
        const { status } = req.query

        const filters: FilterQuery<IFriendShip> = { status: status ? status : FriendShipStatusEnum.PENDING }

        if (filters.status == FriendShipStatusEnum.ACCEPTED) filters.$or = [{ requestToId: _id }, { requestFromId: _id }]
        else filters.requestToId = _id

        const requests = await this.friendShipRepo.findDocuments(
            filters,
            undefined,
            {
                populate: [
                    {
                        path: 'requestFromId',
                        select: 'firstName lastName profilePicture'
                    },
                    {
                        path: 'requestToId',
                        select: 'firstName lastName profilePicture'
                    }
                ]
            })

        const groups = await this.conversationRepo.findDocuments({ type: 'group', members: { $in: [_id] } })
        res.json(SuccessResponse('Requests fetched successfully', 200, { requests, groups }))
    }


    // respond to request
    respondToFriendShipRequest = async (req: Request, res: Response) => {
        const { user: { _id } } = (req as IRequest).loggedInUser
        const { friendRequestId, response } = req.body

        const friendRequest = await this.friendShipRepo.findOnDocument({ _id: friendRequestId, requestToId: _id, status: FriendShipStatusEnum.PENDING })
        if (!friendRequest) throw new BadRequestException('Friend request not found')

        friendRequest.status = response
        await friendRequest.save()

        res.json(SuccessResponse<IFriendShip>('Requests fetched successfully', 200, friendRequest))
    }
}



export default new ProfileService()