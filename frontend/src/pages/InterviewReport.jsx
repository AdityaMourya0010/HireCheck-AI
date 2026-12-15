import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosClient from '../utils/axios';
import Step3report from '../components/interview/Step3report';


function InterviewReport({ user, setUser }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await axiosClient.get(`/api/interview/${id}`);
        const interviewData = response?.data?.interview;

        // 👇 Agar interview complete nahi hua hai, toh WAPAS USI INTERVIEW PAGE PE BHEJO
        if (interviewData?.status !== "completed") {
          alert("Interview is not completed yet. Please finish it first.");
          navigate(`/interview/${id}`, { replace: true }); 
          return;
        }

        setReport(interviewData);
      } catch (error) {
        console.log("Error fetching report:", error);
        alert("Failed to load report.");
        navigate("/dashboard"); 
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchReport();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07000F] flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-white/25 border-t-white animate-spin" />
      </div>
    );
  }

  if (!report) return null;

  return (
    <Step3report
    user={user}
    setUser={user}
    report={report}
    />
  );
}

export default InterviewReport;