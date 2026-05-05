import cluster from 'cluster'
import os from 'os'
import mail_worker from './main'

const totalCPUs = os.cpus().length

if (cluster.isPrimary) {
    for (let i = 0 ; i < totalCPUs ; i++) {
        cluster.fork()
    }
    cluster.on("disconnect", () => {
        cluster.fork()
    })
    cluster.on("exit", () => {
        cluster.fork()
    })
} else {
    mail_worker()
}