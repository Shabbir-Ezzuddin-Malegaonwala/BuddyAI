import { contentToText } from "./contentToText.js"

export const parseJsonResponse = (content) => {
    const text = contentToText(content)
    const start = text.indexOf("{")
    const end = text.lastIndexOf("}")
    if (start === -1 || end <= start) {
        throw new Error("Model did not return JSON")
    }

    return JSON.parse(text.slice(start, end + 1))
}
