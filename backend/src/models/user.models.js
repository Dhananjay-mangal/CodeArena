import mongoose, {Schema} from "mongoose";

const userSchema = new mongoose.Schema(
    {
        username:{
            type:String,
            required:true,
            unique:true,
            trim:true,
            index:true
        },
        email:{
            type:String,
            required:true,
            unique:true,
            lowercase:true,
            trim:true,
        },
        fullname:{
            type:String,
        },
        profilePhoto:{
            type:String,
            default:"",
        },
        password:{
            type:String,
            required:[true, "Password is required"],
        },
        role:{
            type:String,
            enum:["user","setter","admin"],
            default:"user"
        },
        refreshToken:{
            type:String,
        },
    },
    {timestamps: true}
)

export const User = mongoose.model("User", userSchema);