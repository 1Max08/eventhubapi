import { UserAccount } from "../../domain/entities/user-account"
import { IUserRepository } from "../../domain/interfaces/user-repository.interface"

export class MemoryUserRepository implements IUserRepository {
    public users: UserAccount[] = []

    async save(user: UserAccount) {
        this.users.push(user)
        return user
    }

    async findByEmail(email: string) {
        return this.users.find(user => user.props.email === email) ?? null
    }

    async findById(id: string) {
        return this.users.find(user => user.props.id === id) ?? null
    }
}
