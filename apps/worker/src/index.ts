import { client, addConsumer } from '@repo/redis-client'
import axios from 'axios'

const STREAM_KEY = requireEnv("STREAM_KEY")

const CONSUMER_NUMBER = requireEnv("CONSUMER_NUMBER")

const CONSUMER_GROUP = requireEnv("CONSUMER_GROUP")

const REGION_ID = process.env["REGION_ID"] || requireEnv("CONSUMER_GROUP_ID")

const NOTIFICATION_QUEUE_KEY = requireEnv("NOTIFICATION_QUEUE_KEY")

const DB_STREAM_KEY = requireEnv("DB_STREAM_KEY")

type WebsiteStatus = 'up' | 'down' | 'pending'

type WebsiteMessage = {
    id: string
    message: {
        id?: string
        website_id?: string
        url?: string
    }
}

await client.connect()
try {
    await client.xGroupCreate(STREAM_KEY, CONSUMER_GROUP, '0')
} catch (error) {
    if (!(error instanceof Error) || !error.message.includes('BUSYGROUP')) {
        throw error
    }
}

async function main(){
    while (true) {
        try {
            const response = await addConsumer(
                CONSUMER_GROUP,
                CONSUMER_NUMBER,
                10
            ) as Array<{ messages: WebsiteMessage[] }> | null
            if (!response?.length) continue

            const messages = response.flatMap((stream) => stream.messages) as WebsiteMessage[]
            const processedIds: string[] = []

            await Promise.all(
                messages.map(async ({ id, message }) => {
                    const websiteId = message.website_id || message.id
                    if (!message.url || !websiteId) {
                        processedIds.push(id)
                        return
                    }

                    await checkStatus(message.url, REGION_ID, websiteId)
                    processedIds.push(id)
                })
            )

            if (processedIds.length) {
                await client.xAck(STREAM_KEY, CONSUMER_GROUP, processedIds)
            }
        } catch (error) {
            console.log("Worker loop error:", error)
            await wait(1000)
        }
    }
}

async function checkStatus(url: string, region_id: string, website_id: string) {
    const start = Date.now()
    let status: WebsiteStatus = 'pending'

    try {
        await axios.get(url)
        status = 'up'
    } catch {
        status = 'down'
        await client.lPush(
            NOTIFICATION_QUEUE_KEY,
            JSON.stringify({ url, time: Date.now(), type: 'website-down' })
        )
    }

    const responseTime = Date.now() - start
    await client.xAdd(DB_STREAM_KEY, '*', {
        response_time_ms: String(responseTime),
        region_id,
        website_id,
        status
    })
}

function wait(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms))
}

function requireEnv(name: string): string {
    const value = process.env[name]
    if (!value) throw new Error(`${name} is missing`)
    return value
}

main()
