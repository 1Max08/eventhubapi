import "dotenv/config"
import app from "./app";
import { tokenService } from "./config/services"

const PORT = process.env.PORT || 8000;

const startServer = async () => {
    tokenService()
    app.listen(PORT, () => {
        console.log(`✅ Server is running on port ${PORT}`)
    })
}

startServer().catch((error: unknown) => {
    console.error("Unable to start EventHub API:", error)
    process.exitCode = 1
})