import axios from "axios"
import { PLANS } from "../config/Plans.js"
import razorpay from "../config/razorpay.js"
import Payment from "../models/payment.model.js"
import crypto from "crypto"
export const createOrder = async (req, res) => {
    try {
        const { plan } = req.body
        const userId = req.headers["x-user-id"]
        const selectedPlan = PLANS[plan]

        if (!selectedPlan?.amount) {
            return res.status(404).json({ message: "plan not found" })
        }

        const order = await razorpay.orders.create({
            amount: selectedPlan.amount * 100,
            currency: "INR",
            receipt: `receipt-${Date.now()}`
        })

        await Payment.create({
            userId,
            orderId: order.id,
            amount: selectedPlan.amount,
            credits: selectedPlan.credits,
            plan: selectedPlan.id,
            currency: order.currency,
            status: "created"
        })

        return res.status(200).json({ order, plan: selectedPlan })



    } catch (error) {
        return res.status(500).json({ message: `create order error ${error}` })
    }
}

const signatureMatches = (orderId, paymentId, signature) => {
    const expected = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(`${orderId}|${paymentId}`)
        .digest()
    const received = Buffer.from(String(signature), "hex")
    return received.length === expected.length && crypto.timingSafeEqual(received, expected)
}

export const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body
        if (!signatureMatches(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
            return res.status(400).json({ message: "Payment Verification Failed" })
        }

        // Only the first call finds a "created" payment, so credits are added once.
        const payment = await Payment.findOneAndUpdate(
            { orderId: String(razorpay_order_id), userId: req.headers["x-user-id"], status: "created" },
            { status: "paid", paymentId: razorpay_payment_id }
        )
        if (!payment) {
            return res.status(404).json({ message: "Payment not found or already used" })
        }

        try {
            await axios.post(`${process.env.AUTH_SERVICE}/update-plan`, {
                userId: payment.userId, plan: payment.plan, credits: payment.credits
            })
        } catch (error) {
            // Let the buyer try again if the credits could not be added.
            await Payment.updateOne({ _id: payment._id }, { status: "created" })
            throw error
        }

        return res.status(200).json({ message: "Payment Verified" })
    } catch (error) {
        return res.status(500).json({ message: `verify payment error ${error}` })
    }
}
