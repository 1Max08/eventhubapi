import { LoginUserUseCase } from "../../application/usecases/login-user.usecase"
import { RegisterUserUseCase } from "../../application/usecases/register-user.usecase"
import { ITokenService } from "../../domain/interfaces/token-service.interface"
import { MemoryUserRepository } from "../../infrastructure/repositories/memory-user-repository"
import { JwtTokenService } from "../../infrastructure/security/jwt-token-service"
import { ScryptPasswordHasher } from "../../infrastructure/security/scrypt-password-hasher"
import { UuidGenerator } from "../../infrastructure/security/uuid-generator"

export const userRepository = new MemoryUserRepository()

export const tokenService = (): ITokenService => {
    const secret = process.env.JWT_SECRET
    if (!secret) {
        throw new Error("JWT_SECRET must be configured")
    }
    return new JwtTokenService(secret)
}

export const registerUserUseCase = () => new RegisterUserUseCase(
    userRepository,
    new UuidGenerator(),
    new ScryptPasswordHasher()
)

export const loginUserUseCase = () => new LoginUserUseCase(
    userRepository,
    new ScryptPasswordHasher(),
    tokenService()
)
