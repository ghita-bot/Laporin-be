require('dotenv').config()

const express = require('express')

const http = require('http')

const cors = require('cors')

const { Server } = require('socket.io')

const authRoutes = require('./src/routes/authRoutes')

const reportRoutes = require('./src/routes/reportRoutes')

const commentRoutes = require('./src/routes/commentRoutes')

const likeRoutes = require('./src/routes/likeRoutes')

const chatRoutes = require('./src/routes/chatRoutes')

const adminRoutes = require('./src/routes/adminRoutes')

const userRoutes = require('./src/routes/userRoutes')

const analyticsRoutes = require('./src/routes/analyticsRoutes')

const app = express()

const server =
  http.createServer(app)

const io = new Server(server, {
  cors: {
    origin: '*',
  },
})

app.use(cors())

app.use(express.json())


app.use(express.urlencoded({ extended: true }))

app.use('/api/auth',authRoutes)

app.use('/api/reports',reportRoutes)

app.use('/api/comments',commentRoutes)

app.use('/api/likes',likeRoutes)

app.use('/api/chat',chatRoutes)

app.use('/api/admin',adminRoutes)

app.use('/api/users',userRoutes)

app.use('/api/analytics',analyticsRoutes)

io.on('connection', (socket) => {
  console.log(
    'User connected:',
    socket.id
  )

  socket.on(
    'disconnect',
    () => {
      console.log(
        'User disconnected:',
        socket.id
      )
    }
  )
})

const PORT =
  process.env.PORT || 5000

server.listen(PORT, () => {
  console.log(
    `Server running on port ${PORT}`
  )
})