const jwt = require('jsonwebtoken')
const db = require('../config/db')

const protect = async (
  req,
  res,
  next
) => {
  try {
    const authHeader =
      req.headers.authorization

    if (
      !authHeader ||
      !authHeader.startsWith(
        'Bearer'
      )
    ) {
      return res.status(401).json({
        message:
          'Unauthorized',
      })
    }

    const token =
      authHeader.split(' ')[1]

    const decoded =
      jwt.verify(
        token,
        process.env.JWT_SECRET
      )

    const [users] =
      await db.query(
        `
        SELECT
          id,
          role,
          is_banned
        FROM users
        WHERE id = ?
        `,
        [decoded.id]
      )

    if (
      users.length === 0
    ) {
      return res.status(401).json({
        message:
          'User not found',
      })
    }

    const user =
      users[0]

    if (
      user.is_banned
    ) {
      return res.status(403).json({
        message:
          'Account banned',
      })
    }

    req.user = user

    next()
  } catch (error) {
    return res.status(401).json({
      message:
        'Invalid token',
    })
  }
}

module.exports =
  protect