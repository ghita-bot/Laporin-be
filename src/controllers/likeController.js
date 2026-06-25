const db = require('../config/db')

const toggleLike = async (
  req,
  res
) => {
  try {
    const { reportId } = req.body

    const [existing] =
      await db.query(
        `
        SELECT *
        FROM likes
        WHERE user_id = ?
        AND report_id = ?
        `,
        [req.user.id, reportId]
      )

    if (existing.length > 0) {
      await db.query(
        `
        DELETE FROM likes
        WHERE user_id = ?
        AND report_id = ?
        `,
        [req.user.id, reportId]
      )

      return res.json({
        message: 'Unliked',
      })
    }

    await db.query(
      `
      INSERT INTO likes(
        user_id,
        report_id
      )
      VALUES(?,?)
      `,
      [req.user.id, reportId]
    )

    res.json({
      message: 'Liked',
    })
  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: error.message,
    })
  }
}

module.exports = {
  toggleLike,
}