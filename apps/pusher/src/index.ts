import { client, bulkAddDataToStream } from '@repo/redis-client'

const BATCH_SIZE = 1000
const PUSH_INTERVAL_MS = Number(process.env["PUSH_INTERVAL_MS"] || 3 * 60 * 1000)

await client.connect()
await pushWebsites()

setInterval(() => {
    pushWebsites()
}, PUSH_INTERVAL_MS)

async function pushWebsites() {
    try {
        await bulkAddDataToStream(BATCH_SIZE)
    } catch (error) {
        console.log("Pusher error:", error)
    }
}
