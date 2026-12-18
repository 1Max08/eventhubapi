export interface UserAccountProps {
    id: string
    email: string
    passwordHash: string
    firstName: string
    lastName: string
    role: string
}

export class UserAccount {
    constructor(public props: UserAccountProps) {}

    toPublicProfile() {
        const { id, email, firstName, lastName, role } = this.props
        return { id, email, firstName, lastName, role }
    }
}
