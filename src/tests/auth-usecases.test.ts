import { LoginUserUseCase } from "../application/usecases/login-user.usecase"
import { RegisterUserUseCase } from "../application/usecases/register-user.usecase"
import { ITokenService, TokenClaims } from "../domain/interfaces/token-service.interface"
import { MemoryUserRepository } from "../infrastructure/repositories/memory-user-repository"
import { JwtTokenService } from "../infrastructure/security/jwt-token-service"
import { ScryptPasswordHasher } from "../infrastructure/security/scrypt-password-hasher"

describe("Authentication use cases", () => {
    it("signs and verifies access tokens, and rejects invalid tokens", () => {
        const tokens = new JwtTokenService("test-secret")
        const claims = { userId: "user-1", email: "max@example.com", role: "PARTICIPANT" }

        expect(tokens.verify(tokens.sign(claims))).toEqual(claims)
        expect(() => tokens.verify("invalid-token")).toThrow()
    })

    it("registers a user without storing a plain-text password and allows login", async () => {
        const users = new MemoryUserRepository()
        const passwords = new ScryptPasswordHasher()
        let tokenClaims: TokenClaims | undefined
        const tokens: ITokenService = {
            sign: claims => {
                tokenClaims = claims
                return "signed-token"
            },
            verify: () => {
                throw new Error("Not used in this test")
            },
        }
        const register = new RegisterUserUseCase(users, { generate: () => "user-1" }, passwords)
        const login = new LoginUserUseCase(users, passwords, tokens)

        await expect(register.execute({
            email: "  MAX@example.com ",
            password: "correct-horse",
            firstName: "Max",
            lastName: "User",
        })).resolves.toEqual({
            id: "user-1",
            email: "max@example.com",
            firstName: "Max",
            lastName: "User",
            role: "PARTICIPANT",
        })

        expect(users.users[0].props.passwordHash).not.toBe("correct-horse")
        await expect(login.execute("MAX@example.com", "correct-horse")).resolves.toMatchObject({
            accessToken: "signed-token",
            user: { id: "user-1", email: "max@example.com" },
        })
        expect(tokenClaims).toEqual({ userId: "user-1", email: "max@example.com", role: "PARTICIPANT" })
        await expect(login.execute("max@example.com", "wrong-password")).rejects.toThrow("Invalid email or password")
    })

    it("rejects duplicate email addresses", async () => {
        const users = new MemoryUserRepository()
        const register = new RegisterUserUseCase(users, { generate: () => "user-1" }, new ScryptPasswordHasher())
        const payload = {
            email: "max@example.com",
            password: "correct-horse",
            firstName: "Max",
            lastName: "User",
        }
        await register.execute(payload)
        await expect(register.execute(payload)).rejects.toThrow("Email already exists")
    })
})
