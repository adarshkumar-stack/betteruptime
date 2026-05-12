import { createClient, type RedisArgument } from 'redis'
import { newClient } from '@repo/db'

const STREAM_KEY = process.env.STREAM_KEY as RedisArgument
if (!STREAM_KEY) throw new Error("STREAM_KEY is missing")

export const client = createClient();

client.on('error', function(error: Error){
    console.log("Redis client error: ")
    console.log(error)
})

async function loadWebsites(){
    try {
        const websites = await newClient.website.findMany({
            select: {
                id: true,
                url: true
            }
        })
        return websites
    } catch(err) {
        console.log({
            err,
            message: "Error while loading website Retrying"
        })
        return []
    }
}

export async function bulkAddDataToStream(BATCH_SIZE: number) {
    try {
        const entriesToAdd = await loadWebsites()
        if (!entriesToAdd.length) return 

        for (let i = 0; i < entriesToAdd.length; i += BATCH_SIZE) {
            const batch: { id: string, url: string}[] = entriesToAdd.slice(i, i + BATCH_SIZE);
            const pipeline = client.multi();

            batch.forEach(entry=> {
                pipeline.xAdd(STREAM_KEY, '*', {
                    website_id: entry.id,
                    url: entry.url
                })
            })
            await pipeline.exec()
        }
    } catch (error) {
        console.log('An error occurred during Redis operation:', error)
    }
}

export async function addConsumer(CONSUMER_GROUP: RedisArgument, CONSUMER_NUMBER: RedisArgument, count: number) {
    const res = await client.xReadGroup(CONSUMER_GROUP, CONSUMER_NUMBER, {
            key: STREAM_KEY,
            id: '>'
        },{
            COUNT: count
        }
    )
    console.log(res)
    return res
}

export async function bulkAcknowledge(CONSUEMR_GROUP: RedisArgument, stream_ids: Array<string>){
    const pipeline = client.multi()
    stream_ids.forEach((stream_id) => {
        pipeline.xAck(STREAM_KEY, CONSUEMR_GROUP, stream_id)
    })
    await pipeline.exec()
}
