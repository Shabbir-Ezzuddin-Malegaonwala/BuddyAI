import { createSlice } from "@reduxjs/toolkit";

const messageSlice=createSlice({
    name:"message",
    initialState:{
      messages:[],
      artifacts:[],
      isLoading:false,
      pendingPrompt:null
    },
    reducers:{
       setMessages:(state,action)=>{
        state.messages=action.payload
       },
        addMessage:(state,action)=>{
        state.messages.push(action.payload)
       },
       setArtifacts:(state,action)=>{
        state.artifacts=action.payload
       },
       setIsLoading:(state,action)=>{
        state.isLoading=action.payload
       },
       setPendingPrompt:(state,action)=>{
        state.pendingPrompt=action.payload
       },
       clearPendingPrompt:(state)=>{
        state.pendingPrompt=null
       }

    }
   
})

export const {setMessages,addMessage,setArtifacts,setIsLoading,setPendingPrompt,clearPendingPrompt}=messageSlice.actions 
export default messageSlice.reducer

