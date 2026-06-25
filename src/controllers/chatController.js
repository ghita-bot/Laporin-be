const db = require('../config/db')

// Fungsi untuk mendapatkan respon bot
function getBotResponse(message) {
  const msg = message.toLowerCase()
  
  const responses = [
    { keywords: ['halo', 'hai', 'hello', 'hi', 'hey'], response: 'Halo! Ada yang bisa saya bantu? Silakan ceritakan masalah Anda.' },
    { keywords: ['terima kasih', 'makasih', 'thanks', 'thank you'], response: 'Sama-sama! Senang bisa membantu Anda.' },
    { keywords: ['laporan', 'report', 'pengaduan'], response: 'Untuk membuat laporan, silakan buka menu "Buat Laporan" dan isi detail masalah Anda.' },
    { keywords: ['status', 'update', 'progres'], response: 'Status laporan bisa dilihat di halaman Reports atau Dashboard.' },
    { keywords: ['jalan rusak', 'lubang', 'aspal'], response: 'Laporan jalan rusak akan kami prioritaskan untuk ditindaklanjuti oleh petugas infrastruktur.' },
    { keywords: ['sampah', 'kotor', 'lingkungan'], response: 'Terima kasih telah melaporkan masalah lingkungan. Kami akan teruskan ke petugas terkait.' },
    { keywords: ['banjir', 'genangan', 'air'], response: 'Waspada banjir! Tim kami akan segera berkoordinasi dengan petugas lapangan.' },
  ]

  for (const r of responses) {
    for (const keyword of r.keywords) {
      if (msg.includes(keyword)) {
        return r.response
      } 
    }
  }

  return 'Terima kasih atas pesan Anda. Admin akan segera merespon dalam waktu dekat. Silakan tunggu sebentar.'
}

async function hasAdminRepliedRecently(userId, adminId = 1) {
  try {
    const [messages] = await db.query(`
      SELECT * FROM chats 
      WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
      ORDER BY created_at DESC
      LIMIT 20
    `, [userId, adminId, adminId, userId])

    let lastUserMessage = null
    for (const msg of messages) {
      if (msg.sender_id === userId) {
        lastUserMessage = msg
        break
      }
    }

    if (!lastUserMessage) return false

    const lastUserMessageTime = new Date(lastUserMessage.created_at).getTime()
    for (const msg of messages) {
      if (msg.sender_id === adminId && new Date(msg.created_at).getTime() > lastUserMessageTime) {
        return true
      }
    }
    
    return false
  } catch (error) {
    return false
  }
}

const sendMessage = async (req, res) => {
  try {
    const { receiverId, message } = req.body
    const ADMIN_ID = 1
    const senderId = req.user.id
    const senderRole = req.user.role

    console.log('Send message:', { senderId, senderRole, receiverId, message })

    await db.query(`
      INSERT INTO chats(sender_id, receiver_id, message)
      VALUES(?, ?, ?)
    `, [senderId, receiverId, message])

    // Bot reply hanya untuk USER
    if (senderRole === 'USER') {
      const adminReplied = await hasAdminRepliedRecently(senderId, ADMIN_ID)
      
      if (!adminReplied) {
        const botResponse = getBotResponse(message)
        await db.query(`
          INSERT INTO chats(sender_id, receiver_id, message)
          VALUES(?, ?, ?)
        `, [ADMIN_ID, senderId, botResponse])
        console.log('Bot replied:', botResponse)
      }
    }

    res.json({ message: 'Message sent' })
  } catch (error) {
    console.log('Error in sendMessage:', error)
    res.status(500).json({ message: error.message })
  }
}

const getMessages = async (req, res) => {
  try {
    const otherId = parseInt(req.params.userId)
    const currentUserId = req.user.id
    const currentUserRole = req.user.role

    console.log('Get messages:', { currentUserId, currentUserRole, otherId })

    // User biasa hanya bisa chat dengan admin (id=1)
    if (currentUserRole === 'USER' && otherId !== 1) {
      return res.status(403).json({ message: 'Anda hanya bisa chat dengan admin' })
    }

    const [messages] = await db.query(`
      SELECT * FROM chats
      WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
      ORDER BY created_at ASC
    `, [currentUserId, otherId, otherId, currentUserId])

    res.json(messages)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: error.message })
  }
}

const getChatUsers = async (req, res) => {
  try {
    const currentUserId = req.user.id
    const currentUserRole = req.user.role

    console.log('GetChatUsers called by:', { currentUserId, currentUserRole })

    if (currentUserRole === 'ADMIN' || currentUserRole === 'PETUGAS') {
      // Ambil semua user yang PERNAH chat (sebagai sender ATAU receiver)
      const query = `
        SELECT DISTINCT 
          u.id, 
          u.name, 
          u.role,
          (SELECT COUNT(*) FROM chats WHERE receiver_id = ? AND sender_id = u.id AND sender_id != ?) as unread
        FROM users u
        WHERE u.id IN (
          SELECT DISTINCT sender_id FROM chats WHERE receiver_id = ?
          UNION
          SELECT DISTINCT receiver_id FROM chats WHERE sender_id = ?
        )
        AND u.id != ?
        ORDER BY (
          SELECT MAX(created_at) FROM chats 
          WHERE (sender_id = u.id AND receiver_id = ?) OR (sender_id = ? AND receiver_id = u.id)
        ) DESC
      `
      const [users] = await db.query(query, [currentUserId, currentUserId, currentUserId, currentUserId, currentUserId, currentUserId, currentUserId])
      console.log('Users found:', users.length, users)
      res.json(users)
    } else {
      res.json([])
    }
  } catch (error) {
    console.log('Error in getChatUsers:', error)
    res.status(500).json({ message: error.message })
  }
}

module.exports = {
  sendMessage,
  getMessages,
  getChatUsers,
}