const db = require('../config/db')

const getTopCities = async (req, res) => {
  try {
    const [cities] = await db.query(`
      SELECT 
        COALESCE(city, 'Tidak diketahui') as city,
        COUNT(*) as total_reports
      FROM reports
      WHERE city IS NOT NULL AND city != ''
      GROUP BY city
      ORDER BY total_reports DESC
      LIMIT 10
    `)

    // Jika tidak ada data, return array kosong
    if (!cities || cities.length === 0) {
      return res.json([])
    }

    res.json(cities)
  } catch (error) {
    console.log(error)
    res.status(500).json({
      message: error.message,
    })
  }
}

module.exports = {
  getTopCities,
}