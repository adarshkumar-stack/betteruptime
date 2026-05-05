import { PrismaClient } from "./generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
})

export async function getRegions(){
    const regions = await newClient.region.findMany({
        select: {
          name: true
        }
    })
    return regions
}

export const newClient = new PrismaClient({adapter})
