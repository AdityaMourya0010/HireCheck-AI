import axiosClient from "../utils/axios";

export const getCurrentUser = async () => {
    try{
        const response = await axiosClient.get("/api/auth/me")
        return response.data
    } catch(error){
        console.log(error)
        return null
    }
}

export const use_Coins = async(data) => {
    try{
        const response = await axiosClient.post("/api/auth/useCoins" , data)
        return response.data
    } catch (error) {
        console.log("Coin API error:", error.response?.data || error.message);
        throw error; 
    }
}