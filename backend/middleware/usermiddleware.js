import jwt from 'jsonwebtoken';
import User from '../models/user.js';
import redisClient from '../configs/redis.js';

const isAuth = async (req, res, next) => {
    try {
        const { token } = req.cookies;
        if (!token) throw new Error("Token is Missing");

        // Apna JWT verify karo (Firebase token nahi)
        const payload = jwt.verify(token, process.env.JWT_TOKEN);
        const { _id } = payload;
        if (!_id) throw new Error("User not found");

        const user = await User.findById(_id);
        if (!user) throw new Error("User not found");

        // Redis me check karo ki logout ke baad block hua hai ya nahi
        const isBlocked = await redisClient.exists(`token:${token}`);
        if (isBlocked) throw new Error("Invalid Token (Logged Out)");

        req.user = user;
        next();

    } catch (err) {
        res.status(401).json({ success: false, message: err.message });
    }
};

export default isAuth;