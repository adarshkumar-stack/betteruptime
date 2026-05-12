import express from 'express'
import { z } from 'zod'
import { newClient } from '@repo/db'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const User = z.object({
    email: z.string().email(),
    password : z.string().min(4)
})

const JWT_SECRET = requireEnv("JWT_SECRET")
const cookieOptions = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env["NODE_ENV"] === "production",
    maxAge: 24 * 60 * 60 * 1000
}

export async function signinController(req: express.Request, res: express.Response){
    let { email, password } = req.body;
    if (!email) return res.status(401).json({message : "Email field is empty"})
    if (!password) return res.status(401).json({
        message:"Password field is empty"
    })
    try {
        const user = await newClient.user.findFirst({
            where: { email },
            select: {
                id: true,
                email: true,
                password: true
            }
        })
        if (!user) return res.status(401).json({message : "User not found"})
        if (!user.password) {
            return res.status(401).json({ message: "Invalid credentials" })
        }

        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" })
        }

        const token = jwt.sign(
            { user_id: user.id },
            JWT_SECRET,
            { expiresIn: '24h' }
        )

        res.cookie('jwt', token, cookieOptions)

        res.status(200).json({
            message: "Login successful",
            userId: user?.id
        })
    } catch (e) {
        console.error("Login error:", e);
        res.status(500).json({ message: "Login failed" })
    }
}

export function signoutController(req: express.Request, res: express.Response){
    res.clearCookie('jwt', {
        httpOnly: cookieOptions.httpOnly,
        sameSite: cookieOptions.sameSite,
        secure: cookieOptions.secure
    })
    res.status(200).json({
        message: "User logged out successfully"
    })
}

export async function signupController(req: express.Request, res: express.Response){
    const validuser = User.safeParse(req.body)
    if (!validuser.success) {
        return res.status(400).json({
            message:"Credentials are not came as expected"
        })
    }
    const password = validuser.data.password
    const user_email = validuser.data.email
    const hashPassword = await bcrypt.hash(password, 10)
    try {
        const user = await newClient.user.findUnique({
            where: {
                email: user_email
            },
            select: {
                email: true,
                password: true,
                id: true
            }
        })
        if (user) {
            return res.status(200).json({
                message: "User already exists",
                data: user
            })
        }
        const createdUser = await newClient.user.create({
            data: {
                email: user_email,
                password: hashPassword
            }
        })
        return res.status(200).json({
            message: "User created successfully",
            data : createdUser
        })
    } catch (error) {
        return res.status(500).json({
            message: "DB connection error"
        })
    }
}

function requireEnv(name: string): string {
    const value = process.env[name]
    if (!value) throw new Error(`${name} is missing`)
    return value
}
