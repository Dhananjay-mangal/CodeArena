import mongoose, {Schema} from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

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

userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function(password){
    return await bcrypt.compare(password,this.password);
}

userSchema.methods.generateRefreshToken = function(){
    return jwt.sign({id:this._id},process.env.REFRESH_TOKEN_SECRET,
        {expiresIn:process.env.REFRESH_TOKEN_EXPIRY});
}

userSchema.methods.generateAccessToken = function(){
    return jwt.sign({id:this._id, email:this.email, username:this.username},process.env.ACCESS_TOKEN_SECRET,
        {expiresIn:process.env.ACCESS_TOKEN_EXPIRY});
}

export const User = mongoose.model("User", userSchema);