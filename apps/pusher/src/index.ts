import { type RedisArgument } from 'redis'
import { client, bulkAddDataToStream } from '@repo/redis-client'

await client.connect()

const BATCH_SIZE = 1000
const STREAM_KEY = process.env["STREAM_KEY"] as RedisArgument
if (!STREAM_KEY) throw new Error("STREAM_KEY not set")

await client.xAdd(STREAM_KEY, 'test', {'test' : 'test'})

setInterval(async () => {
    await client.xTrim(STREAM_KEY, 'MAXLEN', 0)
    await client.xGroupSetId(STREAM_KEY, 'workers', '0-0')
    await bulkAddDataToStream(BATCH_SIZE)
}, 3 * 60 * 1000)
