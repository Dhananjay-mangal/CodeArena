import { registration, login, logout, getcurrUser,
    changePassword, refreshAccessToken, updateProfile, 
    deleteProfile, searchUser, getuserLogs,
    codeprofile, getotheruser, changeProfilePhoto} from "../controllers/user.controllers.js";
import { Router } from "express";
import {upload} from "../middlewares/multer.middlewares.js"
import { verifyJWT } from "../middlewares/auth.middlewares.js";

const userRoute = Router();

userRoute.route("/register").post(upload.fields([{ name: "profilePhoto", maxCount: 1 }]), registration); 
userRoute.route("/login").post(login);
userRoute.route("/refresh-token").post(refreshAccessToken);
userRoute.route("/logout").post(verifyJWT, logout);
userRoute.route("/current-user").get(verifyJWT, getcurrUser);
userRoute.route("/change-password").patch(verifyJWT, changePassword);
userRoute.route("/update-profile").patch(verifyJWT, updateProfile);
userRoute.route("/change-profile-photo").patch(
    verifyJWT,
    upload.single("profilePhoto"),
    changeProfilePhoto
);
userRoute.route("/delete-profile").delete(verifyJWT, deleteProfile);
userRoute.route("/search-user").get(verifyJWT, searchUser);
userRoute.route("/get-logs/:problem_id").get(verifyJWT, getuserLogs);
userRoute.route("/get-coding-history").get(verifyJWT, codeprofile);
userRoute.route("/get-user/:id").get(verifyJWT, getotheruser);

export { userRoute };