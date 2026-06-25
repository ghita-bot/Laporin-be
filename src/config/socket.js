const db = require('../config/db')

const initSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(
      'User connected:',
      socket.id
    )

    socket.on(
      'send_message',
      async (data) => {
        try {
          const {
            sender_id,
            receiver_id,
            message,
          } = data

          await db.query(
            `
            INSERT INTO chats(
              sender_id,
              receiver_id,
              message
            )
            VALUES(?,?,?)
            `,
            [
              sender_id,
              receiver_id,
              message,
            ]
          )

          io.emit(
            'receive_message',
            data
          )
        } catch (error) {
          console.log(error)
        }
      }
    )

    socket.on(
      'disconnect',
      () => {
        console.log(
          'User disconnected:',
          socket.id
        )
      }
    )
  })
}

module.exports = initSocket