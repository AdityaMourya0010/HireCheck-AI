import axios from "axios";

const axiosClient = axios.create({
  baseURL: "http://localhost:8000",
  withCredentials: true, // ✅ Ye hona chahiye
});

const ACTION_LABELS = {
  "resume-scorer": "Resume Scorer",
  "resume-builder": "Resume Builder",
  "roadmap-builder": "Roadmap Generator",
  "start-interview": "AI Interview",
};

const parseRequestData = (data) => {
  if (!data) return {};
  if (typeof data === "object") return data;
  try {
    return JSON.parse(data);
  } catch {
    return {};
  }
};

const formatActionLabel = (action) => {
  if (!action) return "Interview Coins Used";
  if (ACTION_LABELS[action]) return ACTION_LABELS[action];
  return String(action)
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
};

const emitCoinToast = (detail) => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("coin-toast", { detail }));
};

axiosClient.interceptors.response.use(
  (response) => {
    try {
      if (!response.config?.skipCoinToast) {
        const url = response.config?.url || "";
        const resData = response.data;
        const hasBalance =
          resData &&
          typeof resData === "object" &&
          resData.interviewCoin !== undefined &&
          resData.interviewCoin !== null;

        if (hasBalance) {
          const reqBody = parseRequestData(response.config?.data);

          if (/\/useCoins\b/i.test(url)) {
            emitCoinToast({
              type: "deduct",
              amount: Number(reqBody.coins ?? resData.coins ?? resData.deducted) || undefined,
              label: formatActionLabel(reqBody.action),
              balance: resData.interviewCoin,
            });
          } else if (/\/addCoins\b/i.test(url) || /\/billing\/verify\b/i.test(url)) {
            const isBilling = /\/billing\/verify\b/i.test(url);
            emitCoinToast({
              type: "add",
              amount:
                Number(resData.addedCoins ?? resData.coins ?? resData.amount ?? reqBody.coins ?? reqBody.amount) ||
                undefined,
              label: isBilling ? "Payment Successful" : "Coins Added",
              balance: resData.interviewCoin,
            });
          }
        }
      }
    } catch {
      // Never break API responses due to toast notification errors
    }

    return response;
  },
  (error) => {
    try {
      if (!error.config?.skipCoinToast) {
        const url = error.config?.url || "";
        const status = error.response?.status;
        const serverMessage =
          error.response?.data?.message || error.response?.data?.error || "";
        const isInsufficient =
          status === 403 &&
          (/not enough|insufficient|coin/i.test(serverMessage) || /\/useCoins\b/i.test(url));
        const isUseCoinsError = /\/useCoins\b/i.test(url);

        if (isInsufficient) {
          emitCoinToast({
            type: "error",
            label: "Not enough Interview Coins",
            message: serverMessage || "Top up your coins to continue.",
          });
        } else if (isUseCoinsError) {
          emitCoinToast({
            type: "error",
            label: /not enough|insufficient/i.test(serverMessage)
              ? "Not enough Interview Coins"
              : "Could not use coins",
            message: serverMessage || error.message || "Please try again.",
          });
        }
      }
    } catch {
      // Never swallow or alter axios errors
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
