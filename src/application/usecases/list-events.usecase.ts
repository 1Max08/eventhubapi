import { IEventRepository } from "../../domain/interfaces/event-repository.interface"

export class ListEventsUseCase {
    constructor(private readonly eventRepository: IEventRepository) {}

    async execute(page: number, pageSize: number) {
        if (!Number.isSafeInteger(page) || page < 1) {
            throw new Error("Page must be a positive integer")
        }
        if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
            throw new Error("Page size must be between 1 and 100")
        }

        const { events, total } = await this.eventRepository.findPage((page - 1) * pageSize, pageSize)
        return {
            items: events.map(event => event.props),
            pagination: {
                page,
                pageSize,
                total,
                totalPages: Math.ceil(total / pageSize),
            },
        }
    }
}
