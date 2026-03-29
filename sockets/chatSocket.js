module.exports = (io)=>{

const users = {}

io.on("connection",(socket)=>{

console.log("connected",socket.id)

/* JOIN ROOM */

socket.on("join_room",({nickname,room})=>{

socket.join(room)

users[socket.id] = {nickname,room}

/* GET USERS IN ROOM */

const roomUsers = Object.values(users)
.filter(u=>u.room===room)
.map(u=>u.nickname)

/* SEND USERS LIST */

io.to(room).emit("room_users",roomUsers)

/* SEND USER COUNT */

io.emit("room_count",{
room,
count:roomUsers.length
})

})

/* SEND MESSAGE */

socket.on("send_message",(data)=>{

io.to(data.room).emit("receive_message",data)

})

/* DISCONNECT */

socket.on("disconnect",()=>{

const user = users[socket.id]

if(!user) return

const room = user.room

delete users[socket.id]

const roomUsers = Object.values(users)
.filter(u=>u.room===room)
.map(u=>u.nickname)

io.to(room).emit("room_users",roomUsers)

io.emit("room_count",{
room,
count:roomUsers.length
})

})

})

}