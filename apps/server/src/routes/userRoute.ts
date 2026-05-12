import express from 'express'
import { loadWebsiteData, websitesOverview, addNewWebsite, removeWebsite } from '../controllers/userController'
import { authMiddleware } from '../middlewares/middleware'

const userRouter = express.Router()

userRouter.use(authMiddleware)

userRouter.get('/', websitesOverview)
userRouter.post('/monitor', loadWebsiteData)
userRouter.post('/remove', removeWebsite)
userRouter.post('/add', addNewWebsite)

export default userRouter 