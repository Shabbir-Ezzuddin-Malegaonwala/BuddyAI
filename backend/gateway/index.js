import express from "express"
import dotenv from "dotenv"
dotenv.config()
import cors from "cors"
import cookieParser from "cookie-parser"
import { getCurrentUser } from "./controllers/user.controller.js"
import protect from "./middleware/auth.middleware.js"
import { proxyWithHeader } from "./utils/proxyWithHeader.js"
import morgan from "morgan"
const port =process.env.PORT

const app=express()
app.use(cors({
    origin:process.env.FRONTEND_URL,
    credentials:true
}))
app.use(morgan("dev"))
app.use(cookieParser())
// Only these are public. The credit and plan routes are for the other services.
const authProxy=proxyWithHeader(process.env.AUTH_SERVICE)
app.use("/api/auth",(req,res,next)=>{
    const open=["POST /login","POST /dev-login","GET /logout"]
    if(!open.includes(`${req.method} ${req.path}`)){
        return res.status(404).json({message:"Not found"})
    }
    return authProxy(req,res,next)
})
app.use("/api/chat/save-message",(req,res)=>res.status(404).json({message:"Not found"}))
app.use("/api/chat",protect,proxyWithHeader(process.env.CHAT_SERVICE))
app.use("/api/agent",protect,proxyWithHeader(process.env.AGENT_SERVICE))
app.use("/api/billing",protect,proxyWithHeader(process.env.BILLING_SERVICE))
app.get("/api/me",protect,getCurrentUser)
app.get("/",(req,res)=>{
    res.json({message:"hello from gateway v5"})
})

app.listen(port,()=>{
    console.log(`gateway started at ${port}`)
})
