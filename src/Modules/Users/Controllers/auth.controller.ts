import { Router } from "express";
import AuthService from "../Services/auth.service";
import { authentication, validationMiddleware } from "../../../Middleware";
import { SignUpValidator } from "../../../Validators";
const authController = Router();

// SignUp
authController.post('/signUp', AuthService.signUp)

// Confirm email
authController.put('/confirmEmail', AuthService.confirmEmail)

// Signin 
authController.post('/signIn', AuthService.SignIn)

// Forget password 

// Reset password

// Authentication with Gmail

// Resend

// logout
authController.post('/logout', authentication, AuthService.logout)
export { authController }