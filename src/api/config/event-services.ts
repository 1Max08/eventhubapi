import { CreateEventUseCase } from "../../application/usecases/create-event.usecase"
import { ListEventsUseCase } from "../../application/usecases/list-events.usecase"
import { MemoryCategoryRepository } from "../../infrastructure/repositories/memory-category-repository"
import { MemoryEventRepository } from "../../infrastructure/repositories/memory-event-repository"
import { MemoryVenueRepository } from "../../infrastructure/repositories/memory-venue-repository"
import { UuidGenerator } from "../../infrastructure/security/uuid-generator"

export type { CreateEventPayload } from "../../application/usecases/create-event.usecase"

export const eventRepository = new MemoryEventRepository()
const categoryRepository = new MemoryCategoryRepository(["tech", "music", "sport"])
const venueRepository = new MemoryVenueRepository(["venue-demo", "venue-1"])

export function createEventUseCase() {
    return new CreateEventUseCase(
        eventRepository,
        categoryRepository,
        new UuidGenerator(),
        { now: () => new Date() },
        venueRepository
    )
}

export function listEventsUseCase() {
    return new ListEventsUseCase(eventRepository)
}
