import dotenv from "dotenv"
dotenv.config()
import { ChatOpenRouter } from "@langchain/openrouter"

const textModel = new ChatOpenRouter({
    model: "deepseek/deepseek-chat",
    temperature: 0,
    maxTokens: 2500
})

const visionModel = new ChatOpenRouter({
    model: "minimax/minimax-m3.1-flash:free",
    temperature: 0,
    maxTokens: 1000
})

export const getModel = async (agent) => {
    switch (agent) {
        case "imageAnalyzer":
            return visionModel
        default:
            return textModel
    }
}
