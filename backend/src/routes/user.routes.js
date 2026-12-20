import { registration, login, logout, getcurrUser,
    changePassword, refreshAccessToken, updateProfile, 
    deleteProfile, searchUser, getuserLogs,
    codeprofile, getotheruser, changeProfilePhoto} from "../controllers/user.controllers.js";
import { Router } from "express";
import {upload} from "../middlewares/multer.middlewares.js"
import { verifyJWT } from "../middlewares/auth.middlewares.js";

const userRouter = Router();

userRouter.route("/register").post(upload.fields([{ name: "profilePhoto", maxCount: 1 }]), registration); 
userRouter.route("/login").post(login);
userRouter.route("/refresh-token").post(refreshAccessToken);
userRouter.route("/logout").post(verifyJWT, logout);
userRouter.route("/current-user").get(verifyJWT, getcurrUser);
userRouter.route("/change-password").patch(verifyJWT, changePassword);
userRouter.route("/update-profile").patch(verifyJWT, updateProfile);
userRouter.route("/change-profile-photo").patch(
    verifyJWT,
    upload.single("profilePhoto"),
    changeProfilePhoto
);
userRouter.route("/delete-profile").delete(verifyJWT, deleteProfile);
userRouter.route("/search-user").get(verifyJWT, searchUser);
userRouter.route("/get-logs/:problem_id").get(verifyJWT, getuserLogs);
userRouter.route("/get-coding-history").get(verifyJWT, codeprofile);
userRouter.route("/get-user/:id").get(verifyJWT, getotheruser);

export { userRouter };