import { Event } from "../../domain/entities/event"
import { IEventRepository } from "../../domain/interfaces/event-repository.interface"

export class MemoryEventRepository implements IEventRepository {
    public events: Event[] = []

    async save(event: Event) {
        this.events.push(event)
        return event
    }

    async findById(id: string) {
        return this.events.find(e => e.props.id === id) ?? null
    }

    async findPage(skip: number, take: number) {
        return {
            events: this.events.slice(skip, skip + take),
            total: this.events.length,
        }
    }
}
