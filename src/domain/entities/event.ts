export interface EventProps {
    id: string
    title: string
    description: string
    startDate: Date
    venueId: string
    capacity: number
    ticketsAvailable: number
    price: number
    organizerId: string
    categoryId: string
    imageUrl: string | null
    createdAt: Date
    updatedAt: Date
}

export class Event {
    constructor(public props: EventProps) {}

    hasEmptyTitle() {
        return !this.props.title || this.props.title.trim() === ""
    }

    isInThePast(now: Date) {
        return this.props.startDate.getTime() <= now.getTime()
    }

    hasNoVenue() {
        return !this.props.venueId || this.props.venueId.trim() === ""
    }

    hasInvalidCapacity() {
        return !Number.isInteger(this.props.capacity) || this.props.capacity < 1
    }

    hasInvalidTicketAvailability() {
        return (
            !Number.isInteger(this.props.ticketsAvailable) ||
            this.props.ticketsAvailable < 0 ||
            this.props.ticketsAvailable > this.props.capacity
        )
    }

    hasInvalidPrice() {
        return !Number.isFinite(this.props.price) || this.props.price < 0
    }

    hasInvalidDate() {
        return Number.isNaN(this.props.startDate.getTime())
    }

    hasMissingReference(value: string) {
        return !value || value.trim() === ""
    }

    validateOrThrow(now: Date) {
        if (this.hasEmptyTitle()) {
            throw new Error("Title is required")
        }
        if (this.hasInvalidDate()) {
            throw new Error("Start date is invalid")
        }
        if (this.isInThePast(now)) {
            throw new Error("Start date must be in the future")
        }
        if (this.hasNoVenue()) {
            throw new Error("Venue is required")
        }
        if (this.hasInvalidCapacity()) {
            throw new Error("Capacity must be at least 1")
        }
        if (this.hasInvalidTicketAvailability()) {
            throw new Error("Available tickets must be an integer between 0 and capacity")
        }
        if (this.hasInvalidPrice()) {
            throw new Error("Price must be a non-negative number")
        }
        if (this.hasMissingReference(this.props.organizerId)) {
            throw new Error("Organizer is required")
        }
        if (this.hasMissingReference(this.props.categoryId)) {
            throw new Error("Category is required")
        }
    }
}
