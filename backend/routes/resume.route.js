import express from 'express';
import { uploadResume, getResume } from '../controllers/resume.controllers.js';
import isAuth from '../middleware/usermiddleware.js';
import { upload } from "../middleware/multer.js"

const resumeRouter = express.Router();

// isAuth yahan chalega, req.user set karega, phir controller chalega
resumeRouter.post('/upload', isAuth ,upload.single("resume"), uploadResume);
resumeRouter.get('/getResume', isAuth, getResume);                                  

export default resumeRouter;