import jwt, { JwtPayload } from "jsonwebtoken"
import { ITokenService, TokenClaims } from "../../domain/interfaces/token-service.interface"

export class JwtTokenService implements ITokenService {
    constructor(private readonly secret: string) {
        if (!secret) {
            throw new Error("JWT_SECRET must be configured")
        }
    }

    sign(claims: TokenClaims) {
        return jwt.sign(claims, this.secret, { expiresIn: "1h" })
    }

    verify(token: string): TokenClaims {
        const payload = jwt.verify(token, this.secret) as JwtPayload
        if (
            typeof payload.userId !== "string" ||
            typeof payload.email !== "string" ||
            typeof payload.role !== "string"
        ) {
            throw new Error("Invalid access token")
        }
        return {
            userId: payload.userId,
            email: payload.email,
            role: payload.role,
        }
    }
}
