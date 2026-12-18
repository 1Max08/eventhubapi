import { ListEventsUseCase } from "../application/usecases/list-events.usecase"
import { Event } from "../domain/entities/event"
import { MemoryEventRepository } from "../infrastructure/repositories/memory-event-repository"

describe("List events", () => {
    const repository = new MemoryEventRepository()
    const useCase = new ListEventsUseCase(repository)

    beforeEach(() => {
        repository.events = [1, 2, 3].map(index => new Event({
            id: `event-${index}`,
            title: `Event ${index}`,
            description: "",
            startDate: new Date(`2027-01-0${index}T10:00:00.000Z`),
            venueId: "venue-1",
            capacity: 10,
            ticketsAvailable: 10,
            price: 0,
            organizerId: "user-1",
            categoryId: "tech",
            imageUrl: null,
            createdAt: new Date("2026-01-01T00:00:00.000Z"),
            updatedAt: new Date("2026-01-01T00:00:00.000Z"),
        }))
    })

    it("returns the requested page with pagination metadata", async () => {
        await expect(useCase.execute(2, 2)).resolves.toEqual({
            items: [repository.events[2].props],
            pagination: { page: 2, pageSize: 2, total: 3, totalPages: 2 },
        })
    })

    it("rejects unsafe page numbers and page sizes over the limit", async () => {
        await expect(useCase.execute(Number.MAX_SAFE_INTEGER + 1, 10)).rejects.toThrow("Page must be a positive integer")
        await expect(useCase.execute(1, 101)).rejects.toThrow("Page size must be between 1 and 100")
    })
})
