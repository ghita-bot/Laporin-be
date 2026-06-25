const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(
      'User connected:',
      socket.id
    )

    socket.on('join_room', (userId) => {
      socket.join(userId)
    })

    socket.on('send_message', (data) => {
      io.to(data.receiverId).emit(
        'receive_message',
        data
      )
    })

    socket.on('typing', (data) => {
      io.to(data.receiverId).emit(
        'user_typing',
        data
      )
    })

    socket.on('report_update', (data) => {
      io.emit(
        'report_status_changed',
        data
      )
    })

    socket.on('disconnect', () => {
      console.log('User disconnected')
    })
  })
}

module.exports = socketHandler