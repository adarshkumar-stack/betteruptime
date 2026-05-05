import { newClient } from '@repo/db'

async function deletePrevTicks(){
    const cutOffTime = new Date(Date.now() - 30 * 60 * 1000)
    try{
        await newClient.websiteTicks.deleteMany({
            where: {
                time : {
                    lt: cutOffTime
                }
            }
        })
    } catch (err) {
        console.log(err)
    }
}

setInterval(() => {
    deletePrevTicks()
}, 30 * 60 * 1000)
