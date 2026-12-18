import { NextFunction, Request, Response } from "express"
import { TokenClaims } from "../../domain/interfaces/token-service.interface"
import { tokenService } from "../config/services"
import { ACCESS_TOKEN_COOKIE } from "../config/auth-cookie"

declare global {
    namespace Express {
        interface Request {
            user?: TokenClaims
        }
    }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
    const authorization = req.header("authorization")
    const [scheme, bearerToken] = authorization?.split(" ") ?? []
    const token = req.cookies?.[ACCESS_TOKEN_COOKIE] ??
        (scheme === "Bearer" ? bearerToken : undefined)
    if (!token) {
        return res.status(401).json({ error: "Authentication required" })
    }

    try {
        req.user = tokenService().verify(token)
        next()
    } catch (error) {
        if (error instanceof Error && error.message === "JWT_SECRET must be configured") {
            return next(error)
        }
        return res.status(401).json({ error: "Invalid or expired access token" })
    }
}
