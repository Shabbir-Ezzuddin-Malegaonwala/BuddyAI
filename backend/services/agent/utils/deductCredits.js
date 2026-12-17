import axios from "axios"

export const deductCredits=async (userId,agent)=>{
    try {
       const {data}=await axios.post(`${process.env.AUTH_SERVICE}/deduct-credits`,{userId,agent})
       return data
    } catch (error) {
        if(error.response?.status===402){
            const noCredits=new Error("Not enough credits")
            noCredits.data=error.response.data
            throw noCredits
        }
        throw error
    }
}