const express = require('express')
const router = express.Router()

const authMiddleware = require('../middleware/authMiddleware')
const roleMiddleware = require('../middleware/roleMiddleware')

const {
  getDashboardStats,
  getUsers,
  updateUserRole,
  getAllReports,
  banUser,
  unbanUser,
  deleteReport,
  getPublicStats, // IMPORT FUNGSI BARU
} = require('../controllers/adminController')

// ========== ROUTE PUBLIC (TIDAK PERLU AUTH) ==========
// Route ini bisa diakses oleh siapa saja, termasuk user yang belum login
router.get('/public-stats', getPublicStats)
// ========== SAMPAI SINI ==========

// ========== ROUTE YANG MEMERLUKAN AUTH ==========
router.get('/stats', authMiddleware, roleMiddleware('ADMIN', 'PETUGAS'), getDashboardStats)
router.get('/users', authMiddleware, roleMiddleware('ADMIN'), getUsers)
router.put('/users/:id/role', authMiddleware, roleMiddleware('ADMIN'), updateUserRole)
router.put('/users/:id/ban', authMiddleware, roleMiddleware('ADMIN'), banUser)
router.put('/users/:id/unban', authMiddleware, roleMiddleware('ADMIN'), unbanUser)
router.delete('/reports/:id', authMiddleware, roleMiddleware('ADMIN'), deleteReport)
router.get('/reports', authMiddleware, roleMiddleware('ADMIN', 'PETUGAS'), getAllReports)

module.exports = router