import request from "supertest"
import app from "../api/app"

describe("EventHub in-memory API", () => {
    const previousJwtSecret = process.env.JWT_SECRET

    beforeAll(() => {
        process.env.JWT_SECRET = "eventhub-api-test-secret"
    })

    afterAll(() => {
        if (previousJwtSecret === undefined) {
            delete process.env.JWT_SECRET
        } else {
            process.env.JWT_SECRET = previousJwtSecret
        }
    })

    it("registers, authenticates with an HttpOnly cookie, creates and lists an event", async () => {
        const client = request.agent(app)
        const email = `eventhub-${Date.now()}@example.com`
        const registered = await client
            .post("/auth/register")
            .send({
                email,
                password: "correct-horse",
                firstName: "Test",
                lastName: "User",
            })
            .expect(201)

        expect(registered.body.user).not.toHaveProperty("passwordHash")

        const login = await client
            .post("/auth/login")
            .send({ email, password: "correct-horse" })
            .expect(200)
        expect(login.body).not.toHaveProperty("accessToken")
        expect(login.headers["set-cookie"][0]).toContain("HttpOnly")
        expect(login.headers["set-cookie"][0]).toContain("SameSite=Lax")

        const currentUser = await client.get("/auth/me").expect(200)
        expect(currentUser.body.user.email).toBe(email)

        const eventPayload = {
            title: "Test meetup",
            description: "In-memory event",
            startDate: new Date(Date.now() + 60_000).toISOString(),
            venueId: "venue-demo",
            capacity: 20,
            categoryId: "tech",
        }

        await request(app)
            .post("/events")
            .send(eventPayload)
            .expect(401)

        const created = await client
            .post("/events")
            .send(eventPayload)
            .expect(201)

        const listed = await client
            .get("/events?page=1&pageSize=10")
            .expect(200)
        expect(listed.body.items.map((event: { id: string }) => event.id)).toContain(created.body.id)

        const detail = await client
            .get(`/events/${created.body.id}`)
            .expect(200)
        expect(detail.body.event.title).toBe(eventPayload.title)

        await client.post("/auth/logout").expect(200)
        await client.get("/auth/me").expect(401)
    })

    it("returns a client error for malformed JSON", async () => {
        await request(app)
            .post("/auth/login")
            .set("Content-Type", "application/json")
            .send('{"email":')
            .expect(400, { error: "Invalid request body" })
    })
})
