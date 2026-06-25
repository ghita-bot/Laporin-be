const db = require('../config/db')

const getDashboardStats = async (req, res) => {
  try {
    const [users] = await db.query(`SELECT COUNT(*) as total FROM users`)
    const [reports] = await db.query(`SELECT COUNT(*) as total FROM reports`)
    const [comments] = await db.query(`SELECT COUNT(*) as total FROM comments`)
    const [likes] = await db.query(`SELECT COUNT(*) as total FROM likes`)
    const [pending] = await db.query(`SELECT COUNT(*) as total FROM reports WHERE status = 'PENDING'`)

    res.json({
      users: users[0].total,
      reports: reports[0].total,
      comments: comments[0].total,
      likes: likes[0].total,
      pending: pending[0].total,
    })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: error.message })
  }
}

const getUsers = async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT id, name, email, role, is_banned, created_at
      FROM users
      ORDER BY created_at DESC
    `)
    res.json(users)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: error.message })
  }
}

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body
    if (!['USER', 'PETUGAS', 'ADMIN'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' })
    }
    await db.query(`UPDATE users SET role = ? WHERE id = ?`, [role, req.params.id])
    res.json({ message: 'Role updated' })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: error.message })
  }
}

const banUser = async (req, res) => {
  try {
    await db.query(`UPDATE users SET is_banned = 1 WHERE id = ?`, [req.params.id])
    res.json({ message: 'User banned' })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: error.message })
  }
}

const unbanUser = async (req, res) => {
  try {
    await db.query(`UPDATE users SET is_banned = 0 WHERE id = ?`, [req.params.id])
    res.json({ message: 'User unbanned' })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: error.message })
  }
}

const deleteReport = async (req, res) => {
  try {
    await db.query(`DELETE FROM reports WHERE id = ?`, [req.params.id])
    res.json({ message: 'Report deleted' })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: error.message })
  }
}

const getAllReports = async (req, res) => {
  try {
    const [reports] = await db.query(`
      SELECT reports.*, users.name
      FROM reports
      JOIN users ON reports.user_id = users.id
      ORDER BY reports.created_at DESC
    `)
    res.json(reports)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: error.message })
  }
}

// ========== FUNGSI BARU UNTUK LANDING PAGE (PUBLIC) ==========
const getPublicStats = async (req, res) => {
  try {
    // Total users
    const [users] = await db.query(`SELECT COUNT(*) as total FROM users`)
    const totalUsers = users[0].total

    // Total reports
    const [reports] = await db.query(`SELECT COUNT(*) as total FROM reports`)
    const totalReports = reports[0].total

    // Completed reports (status DONE)
    const [completed] = await db.query(`SELECT COUNT(*) as total FROM reports WHERE status = 'DONE'`)
    const completedReports = completed[0].total

    // Completion rate
    const completionRate = totalReports > 0 ? Math.round((completedReports / totalReports) * 100) : 0

    res.json({
      totalReports,
      totalUsers,
      completedReports,
      completionRate,
    })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: error.message })
  }
}
// ========== SAMPAI SINI ==========

module.exports = {
  getDashboardStats,
  getUsers,
  updateUserRole,
  getAllReports,
  banUser,
  unbanUser,
  deleteReport,
  getPublicStats, // EXPORT FUNGSI BARU
}