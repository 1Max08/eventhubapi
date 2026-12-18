import { Event } from "../entities/event"

export interface IEventRepository {
    save(event: Event): Promise<Event>
    findById(id: string): Promise<Event | null>
    findPage(skip: number, take: number): Promise<{ events: Event[]; total: number }>
}
