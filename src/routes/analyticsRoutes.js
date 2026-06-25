const express = require('express')
const router = express.Router()

const {
  getTopCities,
} = require('../controllers/analysticsController')

// Public endpoint - bisa diakses siapa saja
router.get('/top-cities', getTopCities)

module.exports = router