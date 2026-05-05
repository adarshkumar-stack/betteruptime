import type { RedisArgument } from 'redis'
import { client } from '@repo/redis-client'
import transporter from '@repo/mailer'

const NOTIFICATION_QUEUE_KEY = process.env["NOTIFICATION_QUEUE_KEY"] as RedisArgument
if (!NOTIFICATION_QUEUE_KEY) throw new Error("NOTIFICATION_QUEUE_KEY not found")

type notificationType =  {
    url?: string,
    time?: number,
    type: 'website-down' | 'reset-password'
}

let active_workers = 0;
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
        } catch(err) {
            console.log(err)
            continue
        }
    }

}

async function sendMail(new_notification: notificationType) {
    transporter.sendMail({
        from: '"Maddison Foo Koch" <maddison53@ethereal.email>',
        to: "bar@example.com, baz@example.com",
        subject: "Hello ✔",
        text: new_notification.type === 'website-down'? `Your URL ${new_notification.url} was down at ${new_notification.time}` : `The OTP is ${3423}`
    })
}
