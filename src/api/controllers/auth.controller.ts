import { NextFunction, Request, Response } from "express"
import { loginUserUseCase, registerUserUseCase } from "../config/services"
import {
    ACCESS_TOKEN_COOKIE,
    accessTokenCookieOptions,
    clearAccessTokenCookieOptions,
} from "../config/auth-cookie"

export async function register(req: Request, res: Response, next: NextFunction) {
    try {
        const { email, password, firstName, lastName } = req.body ?? {}
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            typeof firstName !== "string" ||
            typeof lastName !== "string"
        ) {
            return res.status(400).json({ error: "Email, password, firstName and lastName are required" })
        }

        const user = await registerUserUseCase().execute({ email, password, firstName, lastName })
        return res.status(201).json({ user })
    } catch (error) {
        if (error instanceof Error && error.message === "Email already exists") {
            return res.status(409).json({ error: error.message })
        }
        if (error instanceof Error && (
            error.message === "A valid email is required" ||
            error.message === "Password must contain at least 8 characters" ||
            error.message === "First name and last name are required"
        )) {
            return res.status(400).json({ error: error.message })
        }
        next(error)
    }
}

export async function login(req: Request, res: Response, next: NextFunction) {
    try {
        const { email, password } = req.body ?? {}
        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({ error: "Email and password are required" })
        }
        const result = await loginUserUseCase().execute(email, password)
        res.cookie(ACCESS_TOKEN_COOKIE, result.accessToken, accessTokenCookieOptions)
        return res.json({ user: result.user })
    } catch (error) {
        if (error instanceof Error && error.message === "Invalid email or password") {
            return res.status(401).json({ error: error.message })
        }
        next(error)
    }
}

export function currentUser(req: Request, res: Response) {
    const { userId, email, role } = req.user!
    return res.json({ user: { id: userId, email, role } })
}

export function logout(_req: Request, res: Response) {
    res.clearCookie(ACCESS_TOKEN_COOKIE, clearAccessTokenCookieOptions)
    return res.json({ message: "Logged out" })
}
