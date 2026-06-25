const db = require('../config/db')

const getComments = async (
  req,
  res
) => {
  try {
    const [comments] =
      await db.query(
        `
        SELECT
          comments.*,
          users.name
        FROM comments

        JOIN users
        ON comments.user_id = users.id

        WHERE report_id = ?

        ORDER BY comments.created_at DESC
        `,
        [req.params.reportId]
      )

    res.json(comments)
  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: error.message,
    })
  }
}

const createComment = async (
  req,
  res
) => {
  try {
    const {
      reportId,
      message,
    } = req.body

    await db.query(
      `
      INSERT INTO comments(
        user_id,
        report_id,
        message
      )
      VALUES(?,?,?)
      `,
      [
        req.user.id,
        reportId,
        message,
      ]
    )

    res.json({
      message:
        'Comment created',
    })
  } catch (error) {
    console.log(error)

    res.status(500).json({
      message: error.message,
    })
  }
}

module.exports = {
  getComments,
  createComment,
}