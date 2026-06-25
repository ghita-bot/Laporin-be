const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/authMiddleware')
const {
  sendMessage,
  getMessages,
  getChatUsers,
} = require('../controllers/chatController')

// Semua route butuh auth
router.post('/', authMiddleware, sendMessage)
router.get('/users', authMiddleware, getChatUsers)
router.get('/:userId', authMiddleware, getMessages)

module.exports = router