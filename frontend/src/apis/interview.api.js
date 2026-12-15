import axiosClient from "../utils/axios"

export const startInterview = async (data) => {
    try{
        const response = await axiosClient.post("/api/interview/start" , data)
        console.log(response)
        return response.data
    } catch (error) {
        console.log(error)
        return null
    }
}

export const getInterview = async(id) => {
    try{
        const response = await axiosClient.get(`/api/interview/${id}`)
        console.log(response.data)
        return response.data
    } catch (error) {
        console.log(error)
        return null
    }

}

// 3. Submit Answer API (YAHAN DHYAN DE - export const hona chahiye)
export const submitAnswer = async (data) => {
    try {
        const response = await axiosClient.post(`/api/interview/answer`, data);
        console.log(response.data);
        return response.data;
    } catch (error) {
        console.log(error);
        return null;
    }
};

export const getAllInterview = async () => {
    try {
        const response = await axiosClient.get(`/api/interview/all`);
        console.log(response.data);
        return response.data;
    } catch (error) {
        console.log(error);
        return null;
    }
};
