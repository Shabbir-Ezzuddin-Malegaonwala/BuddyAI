import { getAuth } from "firebase-admin/auth"
import { app } from "../config/firebase.js"
import User from "../models/user.model.js"
import redis from "../../../shared/redis/redis.js"

const SESSION_TTL = 7 * 24 * 60 * 60

const COST = { chat: 1, search: 5, coding: 10, pdf: 10, ppt: 10, vision: 10 }

const saveSession = (sessionId, user) => redis.set(`session-${sessionId}`, JSON.stringify({
    userId: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    plan: user.plan,
    credits: user.credits,
    totalCredits: user.totalCredits,
    planExpiresAt: user.planExpiresAt
}), "EX", SESSION_TTL)

const startSession = async (user, res) => {
    const sessionId = crypto.randomUUID()
    await redis.set(`user-session-${user._id}`, sessionId, "EX", SESSION_TTL)
    await saveSession(sessionId, user)

    res.cookie("session", sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: SESSION_TTL * 1000
    })
}

const refreshSession = async (user) => {
    const sessionId = await redis.get(`user-session-${user._id}`)
    if (sessionId) await saveSession(sessionId, user)
}

export const login = async (req, res) => {
    try {
        const { token } = req.body
        const decoded = await getAuth(app).verifyIdToken(token)
        let user = await User.findOne({
            firebaseUid: decoded.uid
        })

        if (!user) {
            user = await User.create({
                firebaseUid: decoded.uid,
                name: decoded.name,
                email: decoded.email,
                avatar: decoded.picture
            })
        }

        await startSession(user, res)

        return res.status(200).json(user)

    } catch (error) {
        return res.status(500).json({ message: `login error ${error}` })
    }
}

export const devLogin = async (req, res) => {
    if (process.env.DEV_AUTH_BYPASS !== "true" || process.env.NODE_ENV !== "development") {
        return res.status(404).json({ message: "Not found" })
    }

    try {
        let user = await User.findOne({ firebaseUid: "dev-local-test" })
        if (!user) {
            user = await User.create({
                firebaseUid: "dev-local-test",
                name: "Buddy Dev",
                email: "dev@buddyai.local",
                avatar: ""
            })
        }

        await startSession(user, res)
        return res.status(200).json(user)
    } catch (error) {
        return res.status(500).json({ message: `dev login error ${error}` })
    }
}

export const logOut = async (req, res) => {
    try {
        const sessionId = req.headers.cookie?.match(/(?:^|;\s*)session=([^;]+)/)?.[1]
        if (sessionId) await redis.del(`session-${sessionId}`)

        res.clearCookie("session")
        return res.status(200).json({ message: "logout successfully" })
    } catch (error) {
        return res.status(500).json({ message: `logout error ${error}` })
    }
}

export const updateUserPayment = async (req, res) => {
    try {
        const { plan, credits, userId } = req.body
        const user = await User.findByIdAndUpdate(userId, {
            $set: { plan, planExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
            $inc: { credits, totalCredits: credits }
        }, { returnDocument: "after" })
        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }

        await refreshSession(user)
        return res.status(200).json({ success: true })
    } catch (error) {
        return res.status(500).json({ message: `update user payment error ${error}` })
    }
}

export const deductCredits = async (req, res) => {
    try {
        const { userId, agent } = req.body
        const cost = COST[agent] || 1

        // Check and deduct in one step, so two requests cannot spend the same credits.
        const user = await User.findOneAndUpdate(
            { _id: userId, credits: { $gte: cost } },
            { $inc: { credits: -cost } },
            { returnDocument: "after" }
        )
        if (!user) {
            return res.status(402).json({ message: "Not enough credits. Please upgrade your plan." })
        }

        await refreshSession(user)
        return res.status(200).json({ success: true, credits: user.credits })
    } catch (error) {
        return res.status(500).json({ message: `deduct credits error ${error}` })
    }
}
