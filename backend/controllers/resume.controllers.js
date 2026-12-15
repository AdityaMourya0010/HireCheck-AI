//pdf ----> pdf Storage ---> text ---> llm ---> agent ---> prompt ----> data
// ---> save mongodb ---> result ---> resume data 

import { resumeAgent } from "../agents/resume.agent.js";
import extractText from "../configs/pdf.js"
import Resume from "../models/resume.js"
import redisClient from "../configs/redis.js";
import fs from "fs"



export const uploadResume = async (req,res) => {
    let file
    try{
        file = req.file;
        if(!file){
            return res.status(400).json({
                success : false,
                message : "Resume PDF is required"
            })
        }

        const userId = req.user._id;

        if(!userId){
            return res.status(400).json({
                success : false,
                message : "UserId is required"
            })
        }

        const resumeText = await extractText(file.path)

        const aiResponse = await resumeAgent(resumeText)

        // Parse karo
        const rawData = JSON.parse(aiResponse);
        
        // Sanitize karo — schema ke hisaab se shape do
        const resumeData = sanitizeResumeData(rawData); 

        let resume = await Resume.findOne({userId})

        if(resume){
            Object.assign(resume , {
                ...resumeData,
                extractedText:resumeText
            })

            await resume.save()
        } else{
            resume = await Resume.create({
                userId,
                extractedText:resumeText,
                ...resumeData
            })
        }

        await redisClient.set(`resume:${userId}` , JSON.stringify(resume));

        await fs.unlinkSync(file.path);

        return res.status(200).json({
            success: true,
            message: "Resume processed successfully",
            data: resume
        })

    } catch (error) {

        console.log(error);

        if(file){
            await fs.unlinkSync(file.path)
        }
        return res.status(500).json({
            success: false,
            message: error.message,
        })
    }
}

export const getResume = async(req,res) => {
    try{
        const userId = req.user._id;

        const cache = await redisClient.get(`resume:${userId}`)

        if(cache){
            return res.status(200).json({
                success:true,
                source:"redis",
                data:JSON.parse(cache)
            })
        }

        const resume = await Resume.findOne({userId})

        if(!resume){
            return res.status(404).json({
                success:false,
                message:"resume not found"
            })
        }

        await redisClient.set(`resume:${userId}` , JSON.stringify(resume));

        return res.status(200).json({
            success:true,
            source:"mongodb",
            data:resume
        })

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success:false,
            message:error.message,
        })
    }
}

// AI response ko schema ke hisaab se shape deta hai
const sanitizeResumeData = (data) => {
    const toArray = (val) => Array.isArray(val) ? val : (val ? [val] : []);

    // Education: string ho toh object me convert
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

    // Projects: string ho toh object me convert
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

    // Experience: string ho toh object me convert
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

    // SuggestedRole: string ho toh array me daal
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
