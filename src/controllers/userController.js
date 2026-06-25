const db =
  require('../config/db')

const getProfile =
  async (req, res) => {
    try {
      const [users] =
        await db.query(
          `
          SELECT
            id,
            name,
            email,
            avatar,
            role,
            is_banned
          FROM users
          WHERE id = ?
          `,
          [req.user.id]
        )

      res.json(users[0])
    } catch (error) {
      res.status(500).json({
        message:
          error.message,
      })
    }
  }

module.exports = {
  getProfile,
}