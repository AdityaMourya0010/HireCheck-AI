import mongoose from "mongoose";
import jwt from 'jsonwebtoken';


const userSchema = new mongoose.Schema({
    firebaseUid:{
        type:String,
        required:true,
        unique:true
    },
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    interviewCoin:{
        type:Number,
        default:100
    }
},{timestamps:true})

userSchema.methods.getJWT = function() {
    return jwt.sign(
        { _id: this._id, email: this.email },
        process.env.JWT_TOKEN,
        { expiresIn: '7d' }
    );
};

const User = mongoose.model("User" , userSchema)

export default User