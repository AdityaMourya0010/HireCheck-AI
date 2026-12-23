// Simple in-memory per-user rate limiter for AI routes
// Note: Render single free instance ke liye kaafi hai.
// Multiple instances ho toh Redis-based limiter use karna.

const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS = 30;    // per user per minute

const userHits = new Map();  // userId -> [timestamps]

const aiRateLimit = (req, res, next) => {
    if (req.method === "GET") return next();
    try {
        const key = req.user?._id?.toString() || req.ip || "anonymous";
        const now = Date.now();

        const timestamps = (userHits.get(key) || []).filter(
            (t) => now - t < WINDOW_MS
        );

        if (timestamps.length >= MAX_REQUESTS) {
            return res.status(429).json({
                success: false,
                code: "AI_RATE_LIMITED",
                message: "Too many AI requests. Please wait a minute and try again."
            });
        }

        timestamps.push(now);
        userHits.set(key, timestamps);
        next();
    } catch (error) {
        // Rate limiter fail ho toh request block na karein
        console.error("Rate limit error:", error.message);
        next();
    }
};

// Memory clean-up (old entries)
setInterval(() => {
    const now = Date.now();
    for (const [key, timestamps] of userHits.entries()) {
        const fresh = timestamps.filter((t) => now - t < WINDOW_MS);
        if (fresh.length === 0) userHits.delete(key);
        else userHits.set(key, fresh);
    }
}, WINDOW_MS).unref?.();

export default aiRateLimit;