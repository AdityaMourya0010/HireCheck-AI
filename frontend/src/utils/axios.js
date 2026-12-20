import axios from "axios";

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
  withCredentials: true,
});

// Chhota helper: toast event bhejne ke liye
function showToast(type, amount, label, balance) {
  window.dispatchEvent(
    new CustomEvent("coin-toast", {
      detail: { type, amount, label, balance },
    })
  );
}

axiosClient.interceptors.response.use(
  (response) => {
    if (response.config?.skipCoinToast) return response;

    const url = response.config.url || "";
    const data = response.data || {};

    // Jab bhi backend se updated interviewCoin balance aaye
    if (data.interviewCoin !== undefined) {
      // 1. Resume Scorer
      if (url.includes("/resume/upload")) {
        showToast("deduct", 10, "Resume Scorer", data.interviewCoin);
      }
      // 2. Roadmap Generator
      else if (url.includes("/roadmap/generate")) {
        showToast("deduct", 20, "Roadmap Generator", data.interviewCoin);
      }
      // 3. Interview Start (interviewId aata hai sirf start me)
      else if (url.includes("/interview") && data.interviewId) {
        showToast("deduct", 50, "AI Interview", data.interviewCoin);
      }
      // 4. Payment verify / coins add
      else if (url.includes("/billing/verify") || url.includes("/addCoins")) {
        showToast("add", data.addedCoins || 500, "Coins Added", data.interviewCoin);
      }
      // 5. Purana useCoins (agar Resume Builder me abhi bhi use ho raha ho)
      else if (url.includes("/useCoins")) {
        showToast("deduct", 10, "Coins Used", data.interviewCoin);
      }
    }

    return response;
  },
  (error) => {
    // Coins kam hone par (403 error)
    if (error.response?.status === 403) {
      showToast(
        "error",
        0,
        "Not Enough Coins",
        error.response?.data?.interviewCoin || 0
      );
    }
    return Promise.reject(error);
  }
);

export default axiosClient;