
import Interview from '../models/interview.models.js';
import graph from '../graph/graph.js'
import redis from '../configs/redis.js'
import User from '../models/user.js';


export const startInterview = async (req, res) => {
    try {
        const userId = req.user._id;
        const {
            type,
            role,
            useResume = false,
            resume = {},
        } = req.body;

        // Dono me se koi ek missing ho toh error (|| safer than &&)
        if (!type || !role) {
            return res.status(400).json({
                success: false,
                message: "Interview type and role are required"
            });
        }

        // 1. AI se pehle check karo coins hain ya nahi (50 coins)
        const user = await User.findById(userId);
        if (!user || user.interviewCoin < 50) {
            return res.status(403).json({
                success: false,
                message: "Not enough interview coins",
                interviewCoin: user?.interviewCoin || 0
            });
        }

        // 2. AI questions generate karo
        const result = await graph.invoke({
            action: "start",
            role,
            type,
            useResume,
            resume
        });

        const questions = result.questions;

        if (!questions || questions.length === 0) {
            return res.status(500).json({
                success: false,
                message: "Failed to generate interview question"
            });
        }

        const interview = await Interview.create({
            userId,
            type,
            role,
            useResume,
            questions,
            currentQuestion: 0,
            status: "in-progress"
        });

        // 3. Interview successfully ban gaya -> Ab 50 coins deduct karo
        user.interviewCoin -= 50;
        await user.save();

        await redis.del(`interviews:${userId}`);

        return res.status(200).json({
            success: true,
            interviewId: interview._id,
            currentQuestion: 0,
            totalQuestion: interview.questions.length,
            question: interview.questions[0],
            interviewCoin: user.interviewCoin // Frontend ko naya balance bhej diya
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


export const submitAnswer = async (req , res) => {

    try{
        const userId = req.user._id;
        const { interviewId , answer } = req.body

        if(!interviewId && !answer) {
            return res.status(400).json({
                success:false,
                message : "Interview Id and answer are required"
            });
        }

        const interview = await Interview.findOne({
            _id : interviewId,
            userId
        })

        if(!interview){
            return res.status(400).json({
                success: false,
                message : "Interview already completed"
            });
        }

        const index = interview.currentQuestion
        const activeQuestion = interview.questions[index]; 

        if(!activeQuestion){
            return res.status(400).json({
                success: false,
                message: "Invalid question index"
            });
        }

        activeQuestion.userAnswer = answer;

        const completed = interview.currentQuestion + 1 >= 
        interview.questions.length;

        const result = await graph.invoke({
            action : "feedback",

            question: activeQuestion.question,  

            answer,

            difficulty: activeQuestion.difficulty, 

            completed,

            role : interview.role,

            type : interview.type,

            questions : interview.questions,

        })

        activeQuestion.feedback = result.feedback;       

        interview.currentQuestion++;

        if(completed){

            interview.status = "completed";

            interview.overallScore = 
                result.report.overallScore

            interview.summary = 
                result.report.summary;

            interview.strengths = 
                result.report.strengths;

            interview.weaknesses = 
                result.report.weaknesses

            interview.recommendations = 
                result.report.recommendations;

            await interview.save()

            await redis.del(`interviews:${userId}`)

            return res.status(200).json({

                success : true,

                completed : true,

                interview,

                feedback : result.feedback,
            });
        }

        await interview.save()

        await redis.del(`interviews:${userId}`)

        return res.status(200).json({

            success : true,

            completed : false,

            currentQuestion : interview.currentQuestion,

            question : 
            interview.questions[
                interview.currentQuestion
            ],

            feedback : result.feedback,
        });


    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success : false , 

            message : error.message,
        });

    }
}



export const getInterview = async (req , res) => {

    try{
        const userId = req.user._id;
        const { id} = req.params

        const interview = await Interview.findOne({
            _id:id,
            userId
        })

        if(!interview) {
            return res.status(404).json({
                success : false,
                message : "Interview not found",
            });
        }

        return res.status(200).json({
            success : true,
            interview,
        });

    } catch(error) {

        console.log(error);

        return res.status(500).json({

            success : false , 

            message : error.message,
        });

    }
}

export const getAllInterview = async (req, res) => {
    try {
        // Monolith me direct user id mil jayegi
        const userId = req.user._id; 

        // 1. Redis Cache Check
        const cache = await redis.get(`interviews:${userId}`);
        if (cache) {
            console.log("✅ Data served from Redis");
            return res.status(200).json(JSON.parse(cache));
        }

        // 2. Database Se Data Lao
        const interviews = await Interview.find({ userId }).sort({ createdAt: -1 });
        const completed = interviews.filter((item) => item.status === "completed");

        const totalQuestions = interviews.reduce(
            (sum, item) => sum + item.questions.length,
            0
        );

        const averageScore = completed.length > 0
            ? Number((completed.reduce((sum, item) => sum + item.overallScore, 0) / completed.length).toFixed(1))
            : 0;

        const stats = {
            totalInterviews: interviews.length,
            totalQuestions,
            completed: completed.length,
            averageScore,
        };

        // 3. Helper Function: Skills Ka Average Nikalo (Screenshots ke exact hisaab se)
        const getAverageData = (list) => {
            // Count calculate karo
            const count = list.reduce((sum, item) => sum + item.questions.length, 0);

            // Agar koi question nahi hai, toh default 0 return karo
            if (count === 0) {
                return [
                    { skill: "Correctness", score: 0 },
                    { skill: "Clarity", score: 0 },
                    { skill: "Relevance", score: 0 },
                    { skill: "Detail", score: 0 },
                    { skill: "Efficiency", score: 0 },
                    { skill: "Communication", score: 0 },
                    { skill: "Problem solving", score: 0 },
                    { skill: "Creativity", score: 0 },
                ];
            }

            const total = {
                correctness: 0, clarity: 0, relevance: 0, detail: 0,
                efficiency: 0, communication: 0, problemSolving: 0, creativity: 0,
            };

            // Har interview ke har question ka score add karo
            list.forEach((interview) => {
                interview.questions.forEach((q) => {
                    total.correctness += q.feedback?.correctness || 0;
                    total.clarity += q.feedback?.clarity || 0;
                    total.relevance += q.feedback?.relevance || 0;
                    total.detail += q.feedback?.detail || 0;
                    total.efficiency += q.feedback?.efficiency || 0;
                    total.communication += q.feedback?.communication || 0;
                    total.problemSolving += q.feedback?.problemSolving || 0;
                    total.creativity += q.feedback?.creativity || 0;
                });
            });

            // Average return karo
            return [
                { skill: "Correctness", score: Math.round(total.correctness / count) },
                { skill: "Clarity", score: Math.round(total.clarity / count) },
                { skill: "Relevance", score: Math.round(total.relevance / count) },
                { skill: "Detail", score: Math.round(total.detail / count) },
                { skill: "Efficiency", score: Math.round(total.efficiency / count) },
                { skill: "Communication", score: Math.round(total.communication / count) },
                { skill: "Problem solving", score: Math.round(total.problemSolving / count) },
                { skill: "Creativity", score: Math.round(total.creativity / count) },
            ];
        };

        // 4. Technical aur HR Interviews Alag Karo
        const technicalInterviews = completed.filter((item) => item.type === "technical");
        const HrInterviews = completed.filter((item) => item.type === "hr");

        // Dono ka data nikalo
        const technicalData = getAverageData(technicalInterviews);
        const hrData = getAverageData(HrInterviews);

        // Dono ka count nikalo
        const technicalCount = technicalInterviews.length;
        const hrCount = HrInterviews.length;

        // 5. Final Payload Banao
        const payload = {
            success: true,
            interviews,
            stats,
            technicalData,
            hrData,
            technicalCount,
            hrCount,
        };

        // 6. Redis Cache Save Karo (600 seconds = 10 minutes)
        await redis.set(
            `interviews:${userId}`,
            JSON.stringify(payload),
            "EX",
            600
        );

        // 7. Response Bhej Do
        return res.status(200).json(payload);

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

