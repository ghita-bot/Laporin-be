// routes/notifications.js
const express = require('express')
const router = express.Router()
const protect = require('../middleware/protect')
const { Notification } = require('../models')

const clients = new Map()

const sendNotification = (userId, notification) => {
  const client = clients.get(userId)
  if (client) {
    client.write(`data: ${JSON.stringify({ type: 'notification', payload: notification })}\n\n`)
  }
}

const sendChatBadge = (userId, count) => {
  const client = clients.get(userId)
  if (client) {
    client.write(`data: ${JSON.stringify({ type: 'chat_badge', payload: count })}\n\n`)
  }
}

// GET /notifications/stream
router.get('/stream', protect, async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()

  const userId = req.user.id
  clients.set(userId, res)

  // Kirim notif unread waktu pertama connect
  const notifs = await Notification.findAll({
    where: { userId, read: false },
    order: [['createdAt', 'DESC']],
  })

  // Kirim unread chat count waktu pertama connect
  const unreadChat = await Message.count({
    where: { receiverId: userId, read: false },
  })

  res.write(`data: ${JSON.stringify({ type: 'init', notifications: notifs, chatBadge: unreadChat })}\n\n`)

  req.on('close', () => clients.delete(userId))
})

// PATCH /notifications/read-all
router.patch('/read-all', protect, async (req, res) => {
  await Notification.update(
    { read: true },
    { where: { userId: req.user.id } }
  )
  res.json({ success: true })
})

// PATCH /notifications/:id/read
router.patch('/:id/read', protect, async (req, res) => {
  await Notification.update(
    { read: true },
    { where: { id: req.params.id, userId: req.user.id } }
  )
  res.json({ success: true })
})

module.exports = { router, sendNotification, sendChatBadge }