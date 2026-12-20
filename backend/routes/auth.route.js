import express from "express"
import { GoogleAuth , logout , useCoins  } from "../controllers/auth.js"
import isAuth from "../middleware/usermiddleware.js"

const authRouter = express.Router()

authRouter.post("/login" , GoogleAuth)

authRouter.post("/logout" , isAuth ,  logout)

authRouter.get("/me", isAuth , (req, res) => { // Naya route
    res.json({ success: true, user: req.user });
});

authRouter.post("/useCoins", isAuth, useCoins);
// authRouter.post("/addCoins", isAuth, addCoins); 

export default authRouter