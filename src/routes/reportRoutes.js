const express = require('express')

const router =
  express.Router()

const {
  getReports,
  getReportById,
  createReport,
  updateReportStatus,
  cancelReport,
  deleteReport,
} = require(
  '../controllers/reportController'
)

const protect =
  require(
    '../middleware/authMiddleware'
  )

const roleMiddleware =
  require(
    '../middleware/roleMiddleware'
  )

const upload =
  require(
    '../middleware/uploadMiddleware'
  )

router.get(
  '/',
  getReports
)

router.get(
  '/:id',
  getReportById
)

router.post(
  '/',
  protect,
  upload.single('image'),
  createReport
)

router.put(
  '/:id/cancel',
  protect,
  cancelReport
)

router.put(
  '/:id/status',
  protect,
  roleMiddleware(
    'ADMIN',
    'PETUGAS'
  ),
  updateReportStatus
)

router.delete(
  '/:id',
  protect,
  roleMiddleware(
    'ADMIN'
  ),
  deleteReport
)

module.exports =
  router