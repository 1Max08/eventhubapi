import { NextFunction, Request, Response } from "express"
import { CreateEventPayload, createEventUseCase, listEventsUseCase } from "../config/event-services"
import { User } from "../../domain/entities/user"
import { eventRepository } from "../config/event-services"

function isCreateEventPayload(body: unknown): body is Omit<CreateEventPayload, "organizer"> {
    if (body === null || typeof body !== "object") {
        return false
    }
    const event = body as Record<string, unknown>
    return (
        typeof event.title === "string" &&
        typeof event.description === "string" &&
        typeof event.startDate === "string" &&
        typeof event.venueId === "string" &&
        typeof event.capacity === "number" &&
        (event.ticketsAvailable === undefined || typeof event.ticketsAvailable === "number") &&
        typeof event.categoryId === "string" &&
        (event.price === undefined || typeof event.price === "number") &&
        (event.imageUrl === undefined || typeof event.imageUrl === "string" || event.imageUrl === null)
    )
}

export async function createEvent(req: Request, res: Response, next: NextFunction) {
    try {
        if (!isCreateEventPayload(req.body)) {
            return res.status(400).json({ error: "Invalid event payload" })
        }
        const payload: CreateEventPayload = {
            ...req.body,
            startDate: new Date(req.body.startDate),
            imageUrl: req.body.imageUrl ?? undefined,
            organizer: new User({ id: req.user!.userId }),
        }
        const id = await createEventUseCase().execute(payload)
        return res.status(201).json({ id })
    } catch (error) {
        if (error instanceof Error && [
            "Title is required",
            "Start date is invalid",
            "Start date must be in the future",
            "Venue is required",
            "Capacity must be at least 1",
            "Available tickets must be an integer between 0 and capacity",
            "Price must be a non-negative number",
            "Organizer is required",
            "Category is required",
            "Category does not exist",
            "Venue does not exist",
        ].includes(error.message)) {
            return res.status(400).json({ error: error.message })
        }
        next(error)
    }
}

function queryInteger(value: unknown, fallback: number) {
    if (value === undefined) {
        return fallback
    }
    if (typeof value !== "string" || !/^\d+$/.test(value)) {
        return Number.NaN
    }
    const parsed = Number(value)
    return Number.isSafeInteger(parsed) ? parsed : Number.NaN
}

export async function listEvents(req: Request, res: Response, next: NextFunction) {
    try {
        const page = queryInteger(req.query.page, 1)
        const pageSize = queryInteger(req.query.pageSize, 10)
        const result = await listEventsUseCase().execute(page, pageSize)
        return res.json(result)
    } catch (error) {
        if (error instanceof Error && (
            error.message === "Page must be a positive integer" ||
            error.message === "Page size must be between 1 and 100"
        )) {
            return res.status(400).json({ error: error.message })
        }
        next(error)
    }
}

export async function getEvent(req: Request, res: Response, next: NextFunction) {
    try {
        const event = await eventRepository.findById(req.params.id)
        if (!event) {
            return res.status(404).json({ error: "Event not found" })
        }
        return res.json({ event: event.props })
    } catch (error) {
        next(error)
    }
}
