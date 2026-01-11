import { Router } from "express";
import { authentication, Multer } from "../../../Middleware";
import profileService from "../Services/profile.service";
const profileController = Router();

// Update profile
profileController.put('/update-profile', authentication, profileService.updateProfile)

// Delete profile
profileController.delete('/delete-account', authentication, profileService.deleteAccount)

// Get profile data
profileController.get('/get-profile', authentication, profileService.getProfile)

// Upload profile picture
profileController.post('/profile-picture', authentication, Multer().single('profilePicture'), profileService.uploadProfilePicture)

// renew signed url
profileController.post('/renew-signed-url', authentication, profileService.renewSignedUrl)

// Upload cover pictures
profileController.post('/cover-picture', authentication, Multer().single('coverPicture'), profileService.uploadCoverPicture)

// List all users 
profileController.get('/list-users', profileService.listUsers)

// send friend request
profileController.post('/send-friend-request', authentication, profileService.sendFriendShipRequest)

// list friend requests
profileController.get('/list-friend-requests', authentication, profileService.listRequests)

// respond to friend request
profileController.patch('/respond-to-friend-request', authentication, profileService.respondToFriendShipRequest)

// create group
// profileController.post('/create-group', authentication, profileService.createGroup)

export { profileController }