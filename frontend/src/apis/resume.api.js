import axiosClient from "../utils/axios";

export const get_Resume = async () => {
    try{
        const response = await axiosClient.get("/api/resume/getResume")
        return response.data
    } catch(error){
        console.log(error)
        return null
    }
}