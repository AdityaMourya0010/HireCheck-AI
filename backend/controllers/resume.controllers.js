//pdf ----> pdf Storage ---> text ---> llm ---> agent ---> prompt ----> data
// ---> save mongodb ---> result ---> resume data 

import { resumeAgent } from "../agents/resume.agent.js";
import extractText from "../configs/pdf.js";
import Resume from "../models/resume.js";
import User from "../models/user.js"; // 👈 Coins ke liye add kiya
import redisClient from "../configs/redis.js";
import fs from "fs";

export const uploadResume = async (req, res) => {
    let file;
    try {
        file = req.file;
        if (!file) {
            return res.status(400).json({
                success: false,
                message: "Resume PDF is required"
            });
        }

        const userId = req.user._id;

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "UserId is required"
            });
        }

        // 1. Pehle check karo coins hain ya nahi (deduct abhi nahi hoga)
        const user = await User.findById(userId);
        if (!user || user.interviewCoin < 10) {
            if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
            return res.status(403).json({
                success: false,
                message: "Not enough interview coins",
                interviewCoin: user?.interviewCoin || 0
            });
        }

        const resumeText = await extractText(file.path);

        const aiResponse = await resumeAgent(resumeText);

        // Parse karo
        const rawData = JSON.parse(aiResponse);

        // Sanitize karo — schema ke hisaab se shape do (TERA ORIGINAL LOGIC)
        const resumeData = sanitizeResumeData(rawData);

        let resume = await Resume.findOne({ userId });

        if (resume) {
            Object.assign(resume, {
                ...resumeData,
                extractedText: resumeText
            });
            await resume.save();
        } else {
            resume = await Resume.create({
                userId,
                extractedText: resumeText,
                ...resumeData
            });
        }

        // 2. AI + DB save success ho gaya -> Ab 10 coins deduct karo
        user.interviewCoin -= 10;
        await user.save();

        await redisClient.set(`resume:${userId}`, JSON.stringify(resume));

        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);

        return res.status(200).json({
            success: true,
            message: "Resume processed successfully",
            data: resume,
            interviewCoin: user.interviewCoin // Frontend ko naya balance bhej diya
        });

    } catch (error) {
        console.log(error);

        if (file && fs.existsSync(file.path)) {
            try { fs.unlinkSync(file.path); } catch (e) {}
        }
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

export const getResume = async (req, res) => {
    try {
        const userId = req.user._id;

        const cache = await redisClient.get(`resume:${userId}`);

        if (cache) {
            return res.status(200).json({
                success: true,
                source: "redis",
                data: JSON.parse(cache)
            });
        }

        const resume = await Resume.findOne({ userId });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "resume not found"
            });
        }

        await redisClient.set(`resume:${userId}`, JSON.stringify(resume));

        return res.status(200).json({
            success: true,
            source: "mongodb",
            data: resume
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// AI response ko schema ke hisaab se shape deta hai (BILKUL SAME)
const sanitizeResumeData = (data) => {
    const toArray = (val) => Array.isArray(val) ? val : (val ? [val] : []);

    let education = [];
    if (Array.isArray(data.education)) {
        education = data.education.map(item => {
            if (typeof item === 'string') {
                return { degree: item, institution: '', year: '', cgpa: '' };
            }
            return {
                degree: item.degree || '',
                institution: item.institution || '',
                year: item.year || '',
                cgpa: item.cgpa || ''
            };
        });
    } else if (typeof data.education === 'string') {
        education = [{ degree: data.education, institution: '', year: '', cgpa: '' }];
    }

    let projects = [];
    if (Array.isArray(data.projects)) {
        projects = data.projects.map(item => {
            if (typeof item === 'string') {
                return { title: item, technologies: [], description: '', link: '' };
            }
            return {
                title: item.title || '',
                technologies: Array.isArray(item.technologies) ? item.technologies : [],
                description: item.description || '',
                link: item.link || ''
            };
        });
    } else if (typeof data.projects === 'string') {
        projects = [{ title: data.projects, technologies: [], description: '', link: '' }];
    }

    let experience = [];
    if (Array.isArray(data.experience)) {
        experience = data.experience.map(item => {
            if (typeof item === 'string') {
                return { company: item, role: '', duration: '', description: '' };
            }
            return {
                company: item.company || '',
                role: item.role || '',
                duration: item.duration || '',
                description: item.description || ''
            };
        });
    } else if (typeof data.experience === 'string') {
        experience = [{ company: data.experience, role: '', duration: '', description: '' }];
    }

    let suggestedRole = [];
    if (Array.isArray(data.suggestedRole)) {
        suggestedRole = data.suggestedRole;
    } else if (typeof data.suggestedRole === 'string' && data.suggestedRole) {
        suggestedRole = [data.suggestedRole];
    }

    return {
        name: data.name || '',
        email: data.email || '',
        phone: data.phone || '',
        summary: data.summary || '',
        score: typeof data.score === 'number' ? data.score : 0,
        education,
        projects,
        experience,
        skills: toArray(data.skills),
        strengths: toArray(data.strengths),
        weaknesses: toArray(data.weaknesses),
        missingSkills: toArray(data.missingSkills),
        suggestedRole,
        recommendations: toArray(data.recommendations)
    };
};