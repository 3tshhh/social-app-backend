import { NextFunction, Request, Response } from "express";
import { JwtPayload } from "jsonwebtoken";

import { HttpException, verifyToken } from "../Utils";
import { IRequest, IUser } from "../Common";
import { UserRepository, BlackListedTokenRepository } from "../DB/Repositories";
import { UserModel, BlackListedTokenModel } from "../DB/Models";
import { BadRequestException } from "../Utils/Errors/exceptions.utils";

const userRepo = new UserRepository()
const blackListedRepo = new BlackListedTokenRepository(BlackListedTokenModel)

export const authentication = async (req: Request, res: Response, next: NextFunction) => {
    const { authorization: token } = req.headers
    if (!token) throw next(new BadRequestException('Please login first'))

    // const [prefix, token] = accessToken.split(' ')
    // console.log(accessToken.split(' '));
    
    
    // if (prefix !== process.env.JWT_PREFIX) return res.status(401).json({ message: 'invalid  token' })

    const decodedData = verifyToken(token, process.env.JWT_ACCESS_SECRET as string)
    if (!decodedData._id) return res.status(401).json({ message: 'invalid payload' })

    const blacklistedToken = await blackListedRepo.findOnDocument({ tokenId: decodedData.jti })
    if (blacklistedToken) return res.status(401).json({ message: 'Your session is expired please to login again' })

        console.log(decodedData);
        
    const user: IUser | null = await userRepo.findDocumentById(decodedData._id, '-password')
    if (!user) return res.status(404).json({ message: 'Please register first' });

    (req as unknown as IRequest).loggedInUser = { user, token: decodedData as JwtPayload }
    next()
}