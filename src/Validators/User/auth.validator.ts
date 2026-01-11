import z from 'zod'
import { GenderEnum } from '../../Common'
import { isValidObjectId } from 'mongoose'


export const SignUpValidator = {
    body: z.strictObject({
        firstName: z.string('First name is required in characters'),
        lastName: z.string('Last name is required in characters'),
        email: z.email('Email is required in a valid formate'),
        password: z.string().regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*])[A-Za-z\d@$!%*]{8,}$/, "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character"),
        gender: z.enum(GenderEnum),
        DOB: z.date().optional(),
        phoneNumber: z.string().min(11).max(11),
        age: z.number().optional(),
    })
        // .superRefine((val, cxt) => {
        //     // password and confirmation password matchig
        //     if (val.password !== val.passwordConfirmation) {
        //         cxt.addIssue({
        //             code: z.ZodIssueCode.custom,
        //             message: 'Passwords do not matchhhhhhhhhhhhh',
        //             path: ['passwordConfirmation']
        //         })
        //     }
        // })
}