import express from 'express'
import axios from 'axios'
import { newClient } from '@repo/db'
import type { authenticatedRequest } from '../interfaces/interface'

export async function websitesOverview(req: authenticatedRequest,res: express.Response) {
    const user_id = req.user_id
    if (!user_id) {
        return res.status(401).json({
        message: "userid param is not provided",
        })
    }
    try {
        const rows = await newClient.$queryRaw<
        {
            website_id: string
            url: string
            timeadded: Date
            email: string
            status: string | null
            response_time_ms: string | null
            time: Date | null
            region_id: string | null
            region_name: string | null
        }[]
        >`
        SELECT DISTINCT ON (w.id, wt.region_id)
            w.id AS website_id,
            w.url,
            w.timeadded,
            u.email,
            wt.status,
            wt.response_time_ms,
            wt.time,
            r.id AS region_id,
            r.name AS region_name
        FROM "User" u
        JOIN "Website" w ON w.owner_id = u.id
        LEFT JOIN "WebsiteTicks" wt ON wt.website_id = w.id
        LEFT JOIN "Region" r ON r.id = wt.region_id
        WHERE u.id = ${user_id}
        ORDER BY w.id, wt.region_id, wt.time DESC
        `

        if (!rows.length) {
            return res.status(404).json({ message: "No data found" })
        }

        const websiteMap = new Map<string, any>()
        for (const row of rows) {
            if (!websiteMap.has(row.website_id)) {
                websiteMap.set(row.website_id, {
                id: row.website_id,
                url: row.url,
                timeadded: row.timeadded,
                regions: [],
                })
            }
            if (!row.region_id) continue
            websiteMap.get(row.website_id).regions.push({
                status: row.status,
                response_time_ms: row.response_time_ms,
                time: row.time,
                region: {
                id: row.region_id,
                name: row.region_name,
                },
            })
        }
        return res.status(200).json({
            email: rows[0].email,
            data: Array.from(websiteMap.values()),
        })
    } catch (err) {
        console.error(err)
        return res.status(500).json({
            message: "Failed to fetch website statuses",
        })
    }
}

export async function loadWebsiteData(req: authenticatedRequest, res: express.Response){
    const user_id = req.user_id 
    const website_id = req.body.website_id
    if (!user_id || !website_id) return res.status(401).json({
        message: "userid or websiteid param is missing"
    })
    try {
        const regions = await newClient.region.findMany({
            select: {
                id: true,
                name: true,
            },
        })

        const found = await newClient.website.findFirst({
            where: {
                id: website_id,
                owner_id: user_id
            }
        })
        if (!found) return res.status(404).json({
            message: "No such website linked with given user"
        })

        const websiteTicks = await Promise.all(
            regions.map(async (region: any) => {
                const ticks = await newClient.websiteTicks.findMany({
                    where: {
                        website_id: website_id,
                        region_id: region.id,
                    },
                    orderBy: {
                        time: "desc",
                    },
                    take: 5,
                    select: {
                        status: true,
                        response_time_ms: true,
                        time: true,
                    },
                });

                return {
                    region_id: region.id,
                    region_name: region.name,
                    ticks,
                }
            })
        )

        return res.status(200).json({
            message: "Fetched successfully",
            data: websiteTicks
        })

    } catch(err) {
        console.log(err)
        return res.status(500).json({
            message: "error while fetching"
        })
    }
}

export async function addNewWebsite(req: authenticatedRequest, res: express.Response){
    const user_id = req.user_id 
    const new_url = normalizeWebsiteUrl(req.body.url)
    if (!user_id || !new_url) {
        return res.status(401).json({
            message: "userid or url is missing"
        })
    }
    try {
        const exist = await newClient.website.findFirst({
            where: {
                owner_id: user_id,
                url: new_url
            }
        })
        if (exist) return res.status(200).json({
            message: "URL already linked with you"
        })
        try {
            await axios.get(new_url, { timeout: 10000 })
        } catch (err) {
            return res.status(400).json({
                message: "URL is not reachable"
            })
        }
        const result = await newClient.website.create({
            data: {
                owner_id: user_id,
                url: new_url
            }
        })
        return res.status(200).json({
            message: "URL added successfully",
            data: result
        })
    } catch(err) {
        console.log(err)
        return res.status(500).json({
            message: "Error while adding website"
        })
    }
}

export async function removeWebsite(req: authenticatedRequest, res: express.Response){
    const user_id = req.user_id 
    const delete_url = normalizeWebsiteUrl(req.body.url)
    if (!user_id || !delete_url) {
        return res.status(401).json({
            message: "userid or url is missing"
        })
    }
    try {
        const exist = await newClient.website.findFirst({
            select: {
                id: true
            },
            where: {
                url: delete_url,
                owner_id: user_id
            }
        })
        if (!exist) return res.status(200).json({
            message: "No such URL linked with given user"
        })
        await newClient.$transaction([
            newClient.websiteTicks.deleteMany({
                where: {
                    website_id: exist.id
                }
            }),
            newClient.website.delete({
                where: {
                    id: exist.id
                }
            })
        ])
        
        return res.status(200).json({
            message: "URL deleted successfully"
        })
    } catch(err) {
        console.log(err)
        return res.status(500).json({
            message: "Error while adding website"
        })
    }
}

function normalizeWebsiteUrl(url: unknown) {
    if (typeof url !== "string") return null

    try {
        const parsed = new URL(url)
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            return null
        }
        return parsed.toString()
    } catch {
        return null
    }
}
