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
        const response = await axiosClient.get(`/api/interview/${id}`);
        setInterview(response.data.interview);
      } catch (error) {
        console.log("Error:", error);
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
      <div className="min-h-screen bg-[#030305] bg-obsidian-grid flex flex-col items-center justify-center gap-3">
        <div className="w-11 h-11 rounded-full border-2 border-white/10 border-t-cyan-400 animate-spin shadow-[0_0_24px_rgba(34,211,238,0.25)]" />
        <p className="text-xs text-zinc-400 font-medium">Loading interview studio...</p>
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
