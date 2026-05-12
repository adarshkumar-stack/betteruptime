import { newClient } from '@repo/db'

const RETENTION_MS = Number(process.env["TICK_RETENTION_MS"] || 30 * 60 * 1000)
const CLEAN_INTERVAL_MS = Number(process.env["CLEAN_INTERVAL_MS"] || 30 * 60 * 1000)

let isCleaning = false

async function deletePrevTicks(){
    if (isCleaning) return

    isCleaning = true
    const cutOffTime = new Date(Date.now() - RETENTION_MS)

    try{
        const result = await newClient.websiteTicks.deleteMany({
            where: {
                time : {
                    lt: cutOffTime
                }
            }
        })
        console.log(`Deleted ${result.count} old website ticks`)
    } catch (err) {
        console.log("Cleaner error:", err)
    } finally {
        isCleaning = false
    }
}

await deletePrevTicks()

setInterval(() => {
    deletePrevTicks()
}, CLEAN_INTERVAL_MS)
