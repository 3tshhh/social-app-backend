import { NextFunction, Request, Response } from "express";
import * as uuid from 'uuid'
import { SignOptions } from "jsonwebtoken";
import { IRequest, IUser, OtpTypesEnum, ProviderEnum, SignUpBodyType } from "../../../Common";
import { BlackListedTokenRepository, UserRepository } from "../../../DB/Repositories";
import { BlackListedTokenModel, UserModel } from "../../../DB/Models";
import { compareHash, encrypt, generateHash, generateToken, localEmitter } from "../../../Utils"
import { ConflictException } from "../../../Utils/Errors/exceptions.utils";
import { SuccessResponse } from "../../../Utils/Response/response-helper.utils";

class AuthService {

    private userRepo: UserRepository = new UserRepository()
    private blackListedRepo: BlackListedTokenRepository = new BlackListedTokenRepository(BlackListedTokenModel)

    signUp = async (req: Request, res: Response) => {
        const { firstName, lastName, email, password, gender, phoneNumber, DOB }: SignUpBodyType = req.body

        const isEmailExists = await this.userRepo.findOnDocument({ email }, 'email')
        // if (isEmailExists) return res.status(409).json({ message: 'Email already exists', data: { invalidEmail: email } })
        if (isEmailExists) throw new ConflictException('Email already exists', { invalidEmail: email })


        // Send OTP
        const otp = Math.floor(Math.random() * 1000000).toString()
        // localEmitter.emit('sendEmail', {
        //     to: email,
        //     subject: 'OTP for SignUp',
        //     content: `Your OTP is ${otp}`
        // })
        const confirmationOtp = {
            value: generateHash(otp),
            expiresAt: Date.now() + 600000,
            otpType: OtpTypesEnum.CONFIRMATION
        }

        const newUser = await this.userRepo.createNewDocument({ firstName, lastName, email, password, gender, DOB, phoneNumber, OTPS: [confirmationOtp] })

        return res.status(201).json(SuccessResponse<IUser>('User created successfully', 201, newUser as unknown as IUser))
    }

    confirmEmail = async (req: Request, res: Response) => {
        const { email, otp } = req.body

        // Find User with email and have a sent confirmation OTP and provider is local
        const user = await this.userRepo.findOnDocument({ email, provider: ProviderEnum.LOCAL, OTPS: { $elemMatch: { otpType: OtpTypesEnum.CONFIRMATION } } }, 'OTPS')
        if (!user) return res.status(404).json({ message: 'User not found or there is no OTP found please try to resend otp or make sure from your email', data: { invalidEmail: email } })

        // fetch the confirmation OTP from the OTPS array
        const confirmationOtp = user.OTPS?.find((otp) => otp.otpType === OtpTypesEnum.CONFIRMATION)
        if (!confirmationOtp) return res.status(404).json({ message: 'Confirmation OTP not found' })

        // check if the otp is expired
        if (confirmationOtp.expiresAt < Date.now()) return res.status(401).json({ message: 'OTP expired' })

        // check if the otp is valid
        const isOtpMatched = compareHash(otp, confirmationOtp.value)
        if (!isOtpMatched) return res.status(401).json({ message: 'Invalid OTP' })

        // update the user
        user.isVerified = true
        // Clear the confirmation OTP from the OTPS array or remove the OTPS array if it is empty
        const restOtps = user.OTPS?.filter((otp) => otp.otpType !== OtpTypesEnum.CONFIRMATION)
        if (restOtps?.length) user.OTPS = restOtps
        else user.OTPS = undefined

        await user.save()

        return res.status(200).json({ message: 'User confirmed successfully Please try to login', data: { user } })

    }

    SignIn = async (req: Request, res: Response) => {

        const { email, password } = req.body

        const user: IUser | null = await this.userRepo.findOnDocument({ email })
        if (!user) return res.status(401).json({ message: 'Email/password is incorrect' })

        const isPasswordMatched = compareHash(password, user.password)
        if (!isPasswordMatched) return res.status(401).json({ message: 'Email/password is incorrect' })

        const accessToken = generateToken(
            {
                _id: user._id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                profilePicture: user.profilePicture,
                provider: user.provider,
                role: user.role
            },
            process.env.JWT_ACCESS_SECRET as string,
            {
                expiresIn: process.env.JWT_ACCESS_EXPIRES_IN as SignOptions["expiresIn"],
                jwtid: uuid.v4()
            }
        )
        const refreshToken = generateToken(
            {
                _id: user._id,
                email: user.email,
                provider: user.provider,
                role: user.role
            },
            process.env.JWT_REFRESH_SECRET as string,
            {
                expiresIn: process.env.JWT_REFRESH_EXPIRES_IN as SignOptions["expiresIn"],
                jwtid: uuid.v4()
            }
        )
        res.status(200).json({ message: 'User logged in successfully', data: { tokens: { refreshToken, accessToken } } })

    }

    logout = async (req: Request, res: Response) => {
        const { token: { jti, exp } } = (req as unknown as IRequest).loggedInUser
        const blackListedToken = await this.blackListedRepo.createNewDocument({ tokenId: jti, expiresAt: new Date(exp || Date.now() + 600000) })
        res.status(200).json({ message: 'User logged out successfully', data: { blackListedToken } })
    }
}

export default new AuthService()