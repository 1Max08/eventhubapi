import { v4 as uuid } from "uuid"
import { IIdGenerator } from "../../domain/interfaces/id-generator.interface"

export class UuidGenerator implements IIdGenerator {
    generate() {
        return uuid()
    }
}
