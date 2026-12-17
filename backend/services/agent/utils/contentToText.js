export const contentToText = (content) => {
    if (Array.isArray(content)) {
        return content.map(part => typeof part === "string" ? part : part?.text || "").join("")
    }
    return String(content ?? "")
}
