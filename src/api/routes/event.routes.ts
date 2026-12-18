import { Router } from "express"
import { createEvent, getEvent, listEvents } from "../controllers/event.controller"
import { authMiddleware } from "../middlewares/auth.middleware"

const router = Router()
router.get("/", listEvents)
router.get("/:id", getEvent)
router.post("/", authMiddleware, createEvent)

export { router as eventRouter }
