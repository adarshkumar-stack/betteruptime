import type { RedisArgument } from 'redis'
import { client } from '@repo/redis-client'
import { sendResetPasswordEmail, sendWebsiteDownEmail } from '@repo/mailer'

const NOTIFICATION_QUEUE_KEY = process.env["NOTIFICATION_QUEUE_KEY"] as RedisArgument
if (!NOTIFICATION_QUEUE_KEY) throw new Error("NOTIFICATION_QUEUE_KEY not found")

const NOTIFICATION_TO = process.env["NOTIFICATION_TO"] || "bar@example.com"

type notificationType = {
    url?: string
    time?: number
    type: 'website-down' | 'reset-password'
    otp?: string | number
    to?: string
    responseTimeMs?: number | string
    regionName?: string
    dashboardUrl?: string
}

let active_workers = 0
const max_worker = 20

await client.connect()

export default async function mail_worker(){
    while (true) {
        if (active_workers >= max_worker) {
            await new Promise((resolve) => {
                setTimeout(resolve, 50)
            })
            continue
        }

        const res = await client.brPop(NOTIFICATION_QUEUE_KEY, 0)
        if (!res) continue

        const raw_data = res.element
        try {
            const parsed_notification: notificationType = JSON.parse(raw_data)
            active_workers++
            sendMail(parsed_notification)
                .catch((error) => console.log(error))
                .finally(() => {
                    active_workers--
                })
        } catch(err) {
            console.log(err)
        }
    }
}

async function sendMail(new_notification: notificationType) {
    const to = new_notification.to || NOTIFICATION_TO

    if (new_notification.type === 'website-down') {
        if (!new_notification.url) throw new Error("Website down notification is missing url")

        await sendWebsiteDownEmail({
            to,
            url: new_notification.url,
            checkedAt: new_notification.time,
            responseTimeMs: new_notification.responseTimeMs,
            regionName: new_notification.regionName,
            dashboardUrl: new_notification.dashboardUrl,
        })
        return
    }

    await sendResetPasswordEmail({
        to,
        otp: new_notification.otp || 3423,
    })
}
