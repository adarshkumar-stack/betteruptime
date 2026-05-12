import express from 'express'
import jwt from 'jsonwebtoken'
import type { authenticatedRequest } from '../interfaces/interface'

const JWT_SECRET = requireEnv("JWT_SECRET")

export function authMiddleware(req: authenticatedRequest, res: express.Response, next: express.NextFunction){
    const jwt_token = req.cookies.jwt
    if (!jwt_token) return res.status(401).json({
        message: "Login first to continue"
    })
    try {
        const decoded = jwt.verify(jwt_token, JWT_SECRET) as { user_id?: string }
        if (!decoded.user_id) {
            return res.status(401).json({
                message: "Session expired Login again"
            })
        }

        req.user_id = decoded.user_id
        next()
    } catch(e) {
        return res.status(401).json({
            message: "Session expired Login again"
        })
    }
}

export function rateLimitter(req: express.Request, res: express.Response, next: express.NextFunction){

}

function requireEnv(name: string): string {
    const value = process.env[name]
    if (!value) throw new Error(`${name} is missing`)
    return value
}
