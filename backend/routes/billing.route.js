import express from "express";
import { createOrder, verifyPayment } from "../controllers/billing.controller.js";
import isAuth from "../middleware/usermiddleware.js"; // Apna auth middleware path check kar lena

const billingRouter = express.Router();

// Payment order create karne ke liye
billingRouter.post("/create", isAuth, createOrder);

// Payment verify karne ke liye
billingRouter.post("/verify", isAuth, verifyPayment);

export default billingRouter;