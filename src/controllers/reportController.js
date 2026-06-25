const db = require('../config/db')

const uploadToSupabase = require(
  '../services/uploadService'
)

const getReports = async (
  req,
  res
) => {
  try {
    const [reports] = await db.query(`
      SELECT
        reports.*,
        users.name,
        users.avatar,

        (
          SELECT COUNT(*)
          FROM likes
          WHERE likes.report_id = reports.id
        ) AS likes,

        (
          SELECT COUNT(*)
          FROM comments
          WHERE comments.report_id = reports.id
        ) AS comments

      FROM reports

      JOIN users
      ON reports.user_id = users.id

      ORDER BY reports.created_at DESC
    `)

    res.json(reports)
  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: error.message,
    })
  }
}

const getReportById = async (
  req,
  res
) => {
  try {
    const [reports] = await db.query(
      `
      SELECT
        reports.*,
        users.name,
        users.avatar,

        (
          SELECT COUNT(*)
          FROM likes
          WHERE likes.report_id = reports.id
        ) AS likes,

        (
          SELECT COUNT(*)
          FROM comments
          WHERE comments.report_id = reports.id
        ) AS comments

      FROM reports

      JOIN users
      ON reports.user_id = users.id

      WHERE reports.id = ?
      `,
      [req.params.id]
    )

    if (reports.length === 0) {
      return res.status(404).json({
        message:
          'Report not found',
      })
    }

    res.json(reports[0])
  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: error.message,
    })
  }
}

const createReport = async (
  req,
  res
) => {
  try {
    const {
      title,
      description,
      category,
      latitude,
      longitude,
      city,
    } = req.body

    let imageUrl = null

    if (req.file) {
      imageUrl =
        await uploadToSupabase(
          req.file
        )
    }

    const [result] = await db.query(
      `
      INSERT INTO reports(
        user_id,
        title,
        description,
        category,
        image_url,
        latitude,
        longitude,
        city
      )
      VALUES(?,?,?,?,?,?,?,?)
      `,
      [
        req.user.id,
        title,
        description,
        category,
        imageUrl,
        latitude
          ? parseFloat(latitude)
          : null,
        longitude
          ? parseFloat(longitude)
          : null,
        city,
      ]
    )

    res.status(201).json({
      message:
        'Report created',
      reportId:
        result.insertId,
    })
  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: error.message,
    })
  }
}

const updateReportStatus =
  async (req, res) => {
    try {
      const { status } =
        req.body

      const allowedStatus = [
        'PENDING',
        'PROCESS',
        'DONE',
        'CANCELLED',
      ]

      if (
        !allowedStatus.includes(
          status
        )
      ) {
        return res.status(400).json({
          message:
            'Invalid status',
        })
      }

      await db.query(
        `
        UPDATE reports
        SET status = ?
        WHERE id = ?
        `,
        [
          status,
          req.params.id,
        ]
      )

      res.json({
        message:
          'Status updated',
      })
    } catch (error) {
      console.log(error)

      res.status(500).json({
        message:
          error.message,
      })
    }
  }

const cancelReport =
  async (req, res) => {
    try {
      const [reports] =
        await db.query(
          `
          SELECT *
          FROM reports
          WHERE id = ?
          `,
          [req.params.id]
        )

      if (
        reports.length === 0
      ) {
        return res.status(404).json({
          message:
            'Report not found',
        })
      }

      const report =
        reports[0]

      if (
        report.user_id !==
        req.user.id
      ) {
        return res.status(403).json({
          message:
            'Not your report',
        })
      }

      await db.query(
        `
        UPDATE reports
        SET status = 'CANCELLED'
        WHERE id = ?
        `,
        [req.params.id]
      )

      res.json({
        message:
          'Report cancelled',
      })
    } catch (error) {
      console.log(error)

      res.status(500).json({
        message:
          error.message,
      })
    }
  }

const deleteReport =
  async (req, res) => {
    try {
      await db.query(
        `
        DELETE FROM reports
        WHERE id = ?
        `,
        [req.params.id]
      )

      res.json({
        message:
          'Report deleted',
      })
    } catch (error) {
      console.log(error)

      res.status(500).json({
        message:
          error.message,
      })
    }
  }

module.exports = {
  getReports,
  getReportById,
  createReport,
  updateReportStatus,
  cancelReport,
  deleteReport,
}