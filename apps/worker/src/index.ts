import { newClient } from '@repo/db'
import { client, addConsumer, bulkAcknowledge } from '@repo/redis-client'
import { type RedisArgument } from 'redis'
import axios from 'axios'
import type { EnumType } from 'typescript'

const STREAM_KEY = process.env["STREAM_KEY"]
if (!STREAM_KEY) throw new Error("STREAM_KEY not found")

const CONSUMER_NUMBER = process.env["CONSUMER_NUMBER"] as RedisArgument
if (!CONSUMER_NUMBER) throw new Error("CONSUMER_NUMBER is missing")

const CONSUMER_GROUP = process.env["CONSUMER_GROUP"] as RedisArgument
if (!CONSUMER_GROUP) throw new Error("CONSUEMR_GROUP is missing")

const CONSUMER_GROUP_ID = process.env["CONSUMER_GROUP_ID"]!
if (!CONSUMER_GROUP_ID) throw new Error("CONSUMER_GROUP_ID is missing")

const NOTIFICATION_QUEUE_KEY = process.env["NOTIFICATION_QUEUE_KEY"] as RedisArgument
if (!NOTIFICATION_QUEUE_KEY) throw new Error("NOTIFICATION_QUEUE_KEY not found")

await client.connect()
await client.xGroupCreate(STREAM_KEY, `betteruptime:${CONSUMER_GROUP}` as RedisArgument, '0')

async function main(){
    while (true) {
        const response = await addConsumer(CONSUMER_GROUP, CONSUMER_NUMBER, 10)
        if (!response) continue

        await Promise.all(
            // @ts-ignore
            response[0].messages.map(({id, message}) => {
                return checkStatus(message.url, CONSUMER_GROUP_ID, id)
            })
        )

        // @ts-ignore
        const urlList = response[0].messages.map(({id}) => id)

        await bulkAcknowledge(CONSUMER_GROUP, urlList) 
    }
}

const DB_STREAM_KEY = process.env["DB_STREAM_KEY"] as RedisArgument
if (!DB_STREAM_KEY) throw new Error("DB_STREAM_KEY not found")

const websiteTickPipeline = client.multi()
let count = 0

async function checkStatus(url: string, region_id: string, website_id: string) {
    const start = Date.now()
    let status: websiteStatus
    axios.get(url).then(() => {
        status = 'up'
    }).catch(async () => {
        status = 'down'
        await client.lPush(NOTIFICATION_QUEUE_KEY, {url: url, time: Date.now(), type: 'website-down'}.toString())

    }).finally(async () => {
        const end = Date.now()
        const responseTime = end - start
        const data =  {
                response_time_ms: `${responseTime}` ,
                region_id: '',
                website_id: '',
                status: status
        }

        if (count < 10) {
            websiteTickPipeline.xAdd(DB_STREAM_KEY, '*', data)
            count++
        } else {
            count = 0
            websiteTickPipeline.exec()
        }
    })
}

enum websiteStatus {
  up,
  down,
  pending
}

main()
