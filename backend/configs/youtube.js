import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const BASE_URL = "https://www.googleapis.com/youtube/v3/search";

const searchVideo = async (topic) => {
    try {
        // Case 1: Pehle "Virtual Code" channel try karo
        let query1 = `${topic} Tutorial`;
        let { data: data1 } = await axios.get(BASE_URL, {
            params: {
                key: process.env.YOUTUBE_API_KEY,
                part: "snippet",
                q: query1,
                maxResults: 1,
                type: "video",
            },
        });

        if (data1.items && data1.items.length > 0) {
            const video = data1.items[0];
            if (video.snippet.channelTitle.toLowerCase().includes("virtual code")) {
                return {
                    title: video.snippet.title,
                    channel: video.snippet.channelTitle,
                    url: `https://www.youtube.com/watch?v=${video.id.videoId}`,
                };
            }
        }

        // Case 2: Agar Virtual Code ka nahi mila, toh general search karo
        let query2 = `${topic} Tutorial`;
        let { data: data2 } = await axios.get(BASE_URL, {
            params: {
                key: process.env.YOUTUBE_API_KEY,
                part: "snippet",
                q: query2,
                maxResults: 1,
                type: "video",
            },
        });

        if (data2.items && data2.items.length > 0) {
            const video = data2.items[0];
            return {
                title: video.snippet.title,
                channel: video.snippet.channelTitle,
                url: `https://www.youtube.com/watch?v=${video.id.videoId}`,
            };
        }

        return null;
    } catch (error) {
        console.log("YouTube API Error:", error.message);
        return null;
    }
};

export default searchVideo; // 👈 Ye line sabse zaroori hai