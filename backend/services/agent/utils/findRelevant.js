import { embeddings } from "../config/embeddings.js"

const similarity = (a, b) => {
    let dot = 0, lengthA = 0, lengthB = 0
    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i]
        lengthA += a[i] ** 2
        lengthB += b[i] ** 2
    }
    return dot / Math.sqrt(lengthA * lengthB)
}

// Each PDF is searched once and then dropped, so no vector database is needed.
export const findRelevant = async (texts, question, count = 5) => {
    const [vectors, target] = await Promise.all([embeddings.embedDocuments(texts), embeddings.embedQuery(question)])
    return texts
        .map((text, i) => ({ text, score: similarity(vectors[i], target) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, count)
        .map(({ text }) => text)
}
