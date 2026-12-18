import express, { NextFunction, Request, Response } from "express"
import cookieParser from "cookie-parser"
import cors from "cors"
import { authRouter } from "./routes/auth.routes"
import { eventRouter } from "./routes/event.routes"

const app = express()

app.use(cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
    credentials: true,
}))
app.use(express.json({ limit: "1mb" }))
app.use(cookieParser())
app.use("/auth", authRouter)
app.use("/events", eventRouter)

app.use((_req, res) => res.status(404).json({ error: "Route not found" }))

app.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
        return next(error)
    }

    const status = (
        error !== null &&
        typeof error === "object" &&
        "status" in error &&
        typeof error.status === "number"
    ) ? error.status : undefined
    if (status === 400) {
        return res.status(400).json({ error: "Invalid request body" })
    }
    if (status === 413) {
        return res.status(413).json({ error: "Request body is too large" })
    }

    console.error(error)
    return res.status(500).json({ error: "Internal server error" })
})

export default app
