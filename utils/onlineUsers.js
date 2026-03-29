let onlineUsers = {}

const addUser = (socketId, user) => {
  onlineUsers[socketId] = user
}

const removeUser = (socketId) => {
  delete onlineUsers[socketId]
}

const getUsers = () => Object.values(onlineUsers)

module.exports = {
  addUser,
  removeUser,
  getUsers
}