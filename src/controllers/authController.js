const db = require('../config/db')

const bcrypt = require('bcryptjs')

const jwt = require('jsonwebtoken')

const register = async (
  req,
  res
) => {
  try {
    const {
      name,
      email,
      password,
    } = req.body

    const [existingUser] =
      await db.query(
        `
        SELECT *
        FROM users
        WHERE email = ?
        `,
        [email]
      )

    if (existingUser.length > 0) {
      return res.status(400).json({
        message:
          'Email already exists',
      })
    }

    const hashedPassword =
      await bcrypt.hash(password, 10)

    await db.query(
      `
      INSERT INTO users(
        name,
        email,
        password
      )
      VALUES(?,?,?)
      `,
      [
        name,
        email,
        hashedPassword,
      ]
    )

    res.status(201).json({
      message:
        'Register success',
    })
  } catch (error) {
    console.log(error)

    res.status(500).json({
      message:
        error.message,
    })
  }
}

const login = async (
  req,
  res
) => {
  try {
    const {
      email,
      password,
    } = req.body

    const [users] =
      await db.query(
        `
        SELECT *
        FROM users
        WHERE email = ?
        `,
        [email]
      )

    if (users.length === 0) {
      return res.status(400).json({
        message:
          'User not found',
      })
    }

    const user = users[0]

    if (user.is_banned) {
      return res.status(403).json({
        message:
          'Account banned',
      })
    }

    const isMatch =
      await bcrypt.compare(
        password,
        user.password
      )

    if (!isMatch) {
      return res.status(400).json({
        message:
          'Wrong password',
      })
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '7d',
      }
    )

    res.json({
      token,

      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        is_banned:
          user.is_banned,
      },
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
  register,
  login,
}