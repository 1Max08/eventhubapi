import { UserAccount } from "../../domain/entities/user-account"
import { IPasswordHasher } from "../../domain/interfaces/password-hasher.interface"
import { IUserRepository } from "../../domain/interfaces/user-repository.interface"
import { IIdGenerator } from "../../domain/interfaces/id-generator.interface"

export interface RegisterUserPayload {
    email: string
    password: string
    firstName: string
    lastName: string
}

export class RegisterUserUseCase {
    constructor(
        private readonly userRepository: IUserRepository,
        private readonly idGenerator: IIdGenerator,
        private readonly passwordHasher: IPasswordHasher
    ) {}

    async execute(payload: RegisterUserPayload) {
        const email = payload.email.trim().toLowerCase()
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            throw new Error("A valid email is required")
        }
        if (payload.password.length < 8) {
            throw new Error("Password must contain at least 8 characters")
        }
        if (!payload.firstName.trim() || !payload.lastName.trim()) {
            throw new Error("First name and last name are required")
        }
        if (await this.userRepository.findByEmail(email)) {
            throw new Error("Email already exists")
        }

        const user = new UserAccount({
            id: this.idGenerator.generate(),
            email,
            passwordHash: await this.passwordHasher.hash(payload.password),
            firstName: payload.firstName.trim(),
            lastName: payload.lastName.trim(),
            role: "PARTICIPANT",
        })
        await this.userRepository.save(user)
        return user.toPublicProfile()
    }
}
