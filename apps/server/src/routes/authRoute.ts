import express from 'express'
import { signinController, signupController } from '../controllers/authController'

const authRouter = express.Router()

authRouter.post('/signin', signinController)
authRouter.post('/signup', signupController)

export default authRouter


