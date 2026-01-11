import { Document, Types } from "mongoose";
import { FriendShipStatusEnum, GenderEnum, OtpTypesEnum, ProviderEnum, RoleEnum } from "..";
import { Request } from "express";
import { JwtPayload } from "jsonwebtoken";

interface IOTP {
    value: string;
    expiresAt: number;
    otpType: OtpTypesEnum;
}

interface IUser extends Document<Types.ObjectId> {

    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: RoleEnum;
    gender: GenderEnum;
    DOB?: Date;
    profilePicture?: string;
    coverPicture?: string[];
    provider: ProviderEnum;
    googleId?: string;
    phoneNumber?: string;
    isVerified?: boolean;
    OTPS?: IOTP[]
}


interface IBlackListedToken extends Document<Types.ObjectId> {
    tokenId: string;
    expiresAt: Date;
}

interface IEmailArgument {
    to: string;
    cc?: string;
    subject: string;
    content: string;
    attachments?: [];
}

interface IRequest extends Request {
    loggedInUser: { user: IUser, token: JwtPayload }
}

interface IFriendShip extends Document<Types.ObjectId> {
    requestFromId: Types.ObjectId;
    requestToId: Types.ObjectId;
    status: FriendShipStatusEnum;
}


export { IUser, IEmailArgument, IRequest, IBlackListedToken, IFriendShip }