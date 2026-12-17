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
      <div className="min-h-screen bg-[#030305] bg-obsidian-grid flex flex-col items-center justify-center gap-3">
        <div className="w-11 h-11 rounded-full border-2 border-white/10 border-t-cyan-400 animate-spin shadow-[0_0_24px_rgba(34,211,238,0.25)]" />
        <p className="text-xs text-zinc-400 font-medium">Compiling performance report...</p>
      </div>
    );
  }

  if (!report) return null;

  return (
    <Step3report
      user={user}
      setUser={setUser}
      report={report}
    />
  );
}

export default InterviewReport;
