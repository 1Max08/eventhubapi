import { IPasswordHasher } from "../../domain/interfaces/password-hasher.interface"
import { ITokenService } from "../../domain/interfaces/token-service.interface"
import { IUserRepository } from "../../domain/interfaces/user-repository.interface"

export class LoginUserUseCase {
    constructor(
        private readonly userRepository: IUserRepository,
        private readonly passwordHasher: IPasswordHasher,
        private readonly tokenService: ITokenService
    ) {}

    async execute(email: string, password: string) {
        const user = await this.userRepository.findByEmail(email.trim().toLowerCase())
        if (!user || !(await this.passwordHasher.verify(password, user.props.passwordHash))) {
            throw new Error("Invalid email or password")
        }

        const { id, role } = user.props
        const accessToken = this.tokenService.sign({ userId: id, email: user.props.email, role })
        return { accessToken, user: user.toPublicProfile() }
    }
}
