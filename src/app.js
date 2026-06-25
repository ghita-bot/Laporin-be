const express = require('express')
const cors = require('cors')
const morgan = require('morgan')
const cookieParser = require('cookie-parser')

const authRoutes = require('./routes/authRoutes')
const reportRoutes = require('./routes/reportRoutes')
const commentRoutes = require('./routes/commentRoutes')
const likeRoutes = require('./routes/likeRoutes')
const analyticsRoutes = require('./routes/analyticsRoutes')
const chatRoutes = require('./routes/chatRoutes')
const errorHandler = require('./middleware/errorMiddleware')
const adminRoutes = require('./routes/adminRoutes')
const notificationRoutes = require('./routes/notificationRoutes')


const app = express()

app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
}))

app.use(express.json())
app.use(cookieParser())
app.use(morgan('dev'))
app.use(errorHandler)

app.use('/api/auth', authRoutes)
app.use('/api/reports', reportRoutes)
app.use('/api/comments', commentRoutes)
app.use('/api/likes', likeRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use('/api/chats', chatRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/notifications', notificationRoutes)

app.get('/', (req, res) => {
  res.json({
    message: 'API Running',
  })
})

module.exports = app