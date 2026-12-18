import { Event } from "../../domain/entities/event"
import { User } from "../../domain/entities/user"
import { ICategoryRepository } from "../../domain/interfaces/category-repository.interface"
import { IDateGenerator } from "../../domain/interfaces/date-generator.interface"
import { IEventRepository } from "../../domain/interfaces/event-repository.interface"
import { IIdGenerator } from "../../domain/interfaces/id-generator.interface"
import { IVenueRepository } from "../../domain/interfaces/venue-repository.interface"

export interface CreateEventPayload {
    title: string
    description: string
    startDate: Date
    venueId: string
    capacity: number
    ticketsAvailable?: number
    price?: number
    categoryId: string
    imageUrl?: string
    organizer: User | null
}

export class CreateEventUseCase {
    constructor(
        private readonly eventRepository: IEventRepository,
        private readonly categoryRepository: ICategoryRepository,
        private readonly idGenerator: IIdGenerator,
        private readonly dateGenerator: IDateGenerator,
        private readonly venueRepository: IVenueRepository
    ) {}

    async execute(payload: CreateEventPayload) {
        if (!payload.organizer) {
            throw new Error("Organizer must be authenticated")
        }

        const now = this.dateGenerator.now()

        const event = new Event({
            id: this.idGenerator.generate(),
            title: payload.title,
            description: payload.description,
            startDate: payload.startDate,
            venueId: payload.venueId,
            capacity: payload.capacity,
            ticketsAvailable: payload.ticketsAvailable ?? payload.capacity,
            price: payload.price ?? 0,
            organizerId: payload.organizer.props.id,
            categoryId: payload.categoryId,
            imageUrl: payload.imageUrl ?? null,
            createdAt: now,
            updatedAt: now,
        })

        event.validateOrThrow(now)

        const categoryExists = await this.categoryRepository.exists(payload.categoryId)
        if (!categoryExists) {
            throw new Error("Category does not exist")
        }

        const venueExists = await this.venueRepository.exists(payload.venueId)
        if (!venueExists) {
            throw new Error("Venue does not exist")
        }

        await this.eventRepository.save(event)

        return event.props.id
    }
}
