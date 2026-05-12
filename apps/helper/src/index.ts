import { newClient } from '@repo/db'
import { client } from '@repo/redis-client'

const DB_STREAM_KEY = requireEnv("DB_STREAM_KEY")
const READ_COUNT = Number(process.env["DB_STREAM_READ_COUNT"] || 100)
const BLOCK_MS = Number(process.env["DB_STREAM_BLOCK_MS"] || 5000)

type WebsiteStatus = 'up' | 'down' | 'pending'

type TickMessage = {
    id: string
    message: {
        response_time_ms?: string
        region_id?: string
        website_id?: string
        status?: string
    }
}

type StreamResponse = Array<{
    messages: TickMessage[]
}>

let lastStreamId = process.env["DB_STREAM_START_ID"] || '0-0'

await client.connect()
await addDataToWebsiteTickDB()

async function addDataToWebsiteTickDB() {
    while (true) {
        try {
            const res = await client.xRead({
                key: DB_STREAM_KEY,
                id: lastStreamId
            }, {
                COUNT: READ_COUNT,
                BLOCK: BLOCK_MS
            }) as StreamResponse | null

            if (!res?.length) continue

            const messages = res.flatMap((stream) => stream.messages)
            const tickList = messages
                .map(({ message }) => parseTick(message))
                .filter((tick): tick is NonNullable<typeof tick> => Boolean(tick))

            if (tickList.length) {
                await newClient.websiteTicks.createMany({
                    data: tickList
                })
            }

            lastStreamId = messages[messages.length - 1]?.id || lastStreamId
        } catch(err) {
            console.log("Helper error:", err)
            await wait(1000)
        }
    }
}

function parseTick(message: TickMessage["message"]) {
    if (!message.response_time_ms || !message.region_id || !message.website_id) {
        return null
    }

    if (!isWebsiteStatus(message.status)) {
        return null
    }

    return {
        response_time_ms: message.response_time_ms,
        region_id: message.region_id,
        website_id: message.website_id,
        status: message.status,
    }
}

function isWebsiteStatus(status: string | undefined): status is WebsiteStatus {
    return status === 'up' || status === 'down' || status === 'pending'
}

function wait(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms))
}

function requireEnv(name: string): string {
    const value = process.env[name]
    if (!value) throw new Error(`${name} is missing`)
    return value
}
