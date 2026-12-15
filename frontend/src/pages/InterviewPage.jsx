import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Step2interview from '../components/interview/Step2interview';
import axiosClient from '../utils/axios';

function InterviewPage({ user, setUser }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        console.log("🔵 Fetching interview:", id);          // 👈 DEBUG
        const response = await axiosClient.get(`/api/interview/${id}`);
        console.log("🟢 Data mila:", response.data);        // 👈 DEBUG
        setInterview(response.data.interview);              // 👈 YE ZAROORI HAI
      } catch (error) {
        console.log("🔴 Error:", error);
        alert("Interview not found");
        navigate("/dashboard");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchInterview();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07000F] flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-white/25 border-t-white animate-spin" />
      </div>
    );
  }

  if (!interview) return null;

  return (
    <Step2interview
      interviewData={{
        interviewId: interview._id,
        currentQuestion: interview.currentQuestion,
        totalQuestions: interview.questions.length,
        question: interview.questions[interview.currentQuestion],
      }}
      user={user}
    />
  );
}

export default InterviewPage;