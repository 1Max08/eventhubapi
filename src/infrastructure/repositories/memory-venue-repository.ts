import { IVenueRepository } from "../../domain/interfaces/venue-repository.interface"

export class MemoryVenueRepository implements IVenueRepository {
    constructor(private readonly venueIds: string[] = []) {}

    async exists(venueId: string) {
        return this.venueIds.includes(venueId)
    }
}
