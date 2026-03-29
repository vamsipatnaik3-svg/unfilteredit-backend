// require("dotenv").config()

// const express = require("express")
// const http = require("http")
// const { Server } = require("socket.io")
// const mongoose = require("mongoose")
// const cors = require("cors")
// const cloudinary = require("cloudinary").v2

// const Room = require("./models/Room")
// const Message = require("./models/Message")
// const PrivateMessage = require("./models/PrivateMessage")

// const uploadRoute = require("./routes/upload")
// const deleteImageRoute = require("./routes/deleteImage")
// const deleteChatRoute = require("./routes/deletePrivateChat")

// const cleanupService = require("./services/cleanupService")
// const adminRoutes = require("./routes/admin")
// const confessionRoutes = require("./routes/confessions")
// const itExperienceRoutes = require("./routes/itExperiences")
// const jobRoutes = require("./routes/jobs")

// const app = express()

// app.use(cors())
// app.use(express.json())

// app.use("/upload", uploadRoute)
// app.use("/delete-image", deleteImageRoute)
// app.use("/delete-chat", deleteChatRoute)

// app.use("/admin", adminRoutes)
// app.use("/confessions", confessionRoutes)
// app.use("/it-experiences", itExperienceRoutes)
// app.use("/jobs", jobRoutes)

// app.get("/check-nickname/:name",(req,res)=>{
// const name = req.params.name.toLowerCase()
// res.json({exists:onlineUsers.has(name)})
// })

// /* ------------------ MONGO ------------------ */

// mongoose.connect(process.env.MONGO_URI)
// .then(()=>console.log("MongoDB connected"))
// .catch(err=>console.log(err))

// /* 🔥 GLOBAL TIMER */
// let nextCleanupTime = Date.now() + (60 * 60 * 1000)

// /* 🔥 AUTO DELETE + TIMER */
// // const startCleanupTimer = () => {

// //   setInterval(async () => {

// //     try {

// //       const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)

// //       const result = await Message.deleteMany({
// //         createdAt: { $lt: oneHourAgo }
// //       })

// //       console.log("🧹 Deleted:", result.deletedCount)

// //       nextCleanupTime = Date.now() + (60 * 60 * 1000)

// //       io.emit("cleanup_timer", nextCleanupTime)

// //     } catch (err) {
// //       console.log("Cleanup error:", err)
// //     }

// //   }, 60 * 60 * 1000)

// // }

// /* ------------------ SERVER ------------------ */

// const server = http.createServer(app)

// const io = new Server(server,{
// cors:{origin:"*"}
// })

// app.set("io", io)

// /* ------------------ USERS ------------------ */

// const users = {}
// const onlineUsers = new Set()

// const emitRoomCounts = () => {
// const counts = {}

// Object.values(users).forEach(user=>{
// user.rooms.forEach(room=>{
// if(!counts[room]) counts[room]=0
// counts[room]++
// })
// })

// io.emit("room_counts_update",counts)
// }

// /* ------------------ SOCKET ------------------ */

// io.on("connection",(socket)=>{

// console.log("User connected:",socket.id)

// /* SEND TIMER ON CONNECT */
// socket.emit("cleanup_timer", nextCleanupTime)

// /* JOIN ROOM */

// socket.on("join_room", async ({nickname,room})=>{

// if(!users[socket.id]){
//   users[socket.id] = { nickname, rooms:[] }
// }

// if(!users[socket.id].rooms.includes(room)){
//   users[socket.id].rooms.push(room)
//   socket.join(room)

//   socket.to(room).emit("system_event",{
//     type:"join",
//     message:`${nickname} joined the room`
//   })
// }

// onlineUsers.add(nickname.toLowerCase())
// io.emit("online_users",[...onlineUsers])

// const history = await Message.find({room})
// .sort({createdAt:1})
// .limit(100)

// socket.emit("room_history",history)

// const roomUsers = Object.values(users)
// .filter(u=>u.rooms.includes(room))
// .map(u=>u.nickname)

// io.to(room).emit("room_users",roomUsers)

// emitRoomCounts()

// })

// /* ROOM MESSAGE */

// socket.on("room_message", async (data)=>{

// const msg = new Message(data)
// await msg.save()

// io.to(data.room).emit("room_message",msg)

// socket.broadcast.emit("room_notification",{
// room:data.room,
// nickname:data.nickname
// })

// })

// /* TYPING */

// socket.on("room_typing",(data)=>{
// socket.to(data.room).emit("room_typing",{nickname:data.nickname})
// })

// /* PRIVATE TYPING */
// socket.on("private_typing",(data)=>{

// let receiverSocket = null

// for(const id in users){
// if(users[id].nickname === data.to){
// receiverSocket = id
// break
// }
// }

// // send typing ONLY to receiver
// if(receiverSocket){
// io.to(receiverSocket).emit("private_typing",{
// from: data.from
// })
// }

// })

// /* PRIVATE */

// socket.on("private_message", async (data)=>{

// const msg = new PrivateMessage(data)
// await msg.save()

// let receiverSocket = null

// for(const id in users){
// if(users[id].nickname === data.to){
// receiverSocket = id
// break
// }
// }

// socket.emit("private_message",msg)

// if(receiverSocket){
// io.to(receiverSocket).emit("private_message",msg)
// }

// })

// socket.on("load_private_messages", async ({from,to})=>{

// const msgs = await PrivateMessage.find({
// $or:[
// {from,to},
// {from:to,to:from}
// ],
// deletedBy:{ $ne: from }
// })

// socket.emit("private_history",msgs)

// })

// /* ADMIN */

// socket.on("kick_user",(data)=>{
// for(const id in users){
// if(users[id].nickname === data.target){
// io.to(id).emit("kicked")
// io.sockets.sockets.get(id)?.disconnect(true)
// }
// }
// })

// socket.on("admin_broadcast",(data)=>{
// io.emit("system_event",{
// type:"broadcast",
// message:`[ADMIN]: ${data.message}`
// })
// })

// /* LOGOUT */

// socket.on("user_logout",(nickname)=>{
// onlineUsers.delete(nickname.toLowerCase())
// io.emit("online_users",[...onlineUsers])
// })

// /* DISCONNECT */

// // socket.on("disconnect",()=>{

// // const user = users[socket.id]
// // if(!user) return

// // onlineUsers.delete(user.nickname)
// // io.emit("online_users",[...onlineUsers])

// // user.rooms.forEach(room=>{

// // const roomUsers = Object.values(users)
// // .filter(u=>u.rooms.includes(room) && u.nickname !== user.nickname)
// // .map(u=>u.nickname)

// // io.to(room).emit("room_users",roomUsers)

// // socket.to(room).emit("system_event",{
// // type:"leave",
// // message:`${user.nickname} left`
// // })

// // })

// // delete users[socket.id]

// // emitRoomCounts()

// // })

// socket.on("disconnect", async ()=>{

// const user = users[socket.id]
// if(!user) return

// const nickname = user.nickname

// /* ------------------ 🔥 NEW: AUTO DELETE PRIVATE CHAT ------------------ */

// try{

// const messages = await PrivateMessage.find({
// $or:[
// {from:nickname},
// {to:nickname}
// ]
// })

// for(const msg of messages){

// // mark as deleted for this user
// if(!msg.deletedBy.includes(nickname)){
// msg.deletedBy.push(nickname)
// await msg.save()
// }

// // if BOTH users deleted → remove permanently
// if(msg.deletedBy.length >= 2){

// if(msg.image){
// const parts = msg.image.split("/")
// const publicId = parts[parts.length-1].split(".")[0]
// await cloudinary.uploader.destroy(`chat_images/${publicId}`)
// }

// await PrivateMessage.deleteOne({_id:msg._id})

// }

// }

// console.log("🧹 Private chats cleared for:", nickname)

// }catch(err){
// console.log("Private cleanup error:",err)
// }

// /* ------------------ EXISTING CODE ------------------ */

// onlineUsers.delete(user.nickname)
// io.emit("online_users",[...onlineUsers])

// user.rooms.forEach(room=>{

// const roomUsers = Object.values(users)
// .filter(u=>u.rooms.includes(room) && u.nickname !== user.nickname)
// .map(u=>u.nickname)

// io.to(room).emit("room_users",roomUsers)

// socket.to(room).emit("system_event",{
// type:"leave",
// message:`${user.nickname} left`
// })

// })

// delete users[socket.id]

// emitRoomCounts()

// })

// socket.on("get_room_history", async (room)=>{

// const history = await Message.find({room})
// .sort({createdAt:1})
// .limit(100)

// socket.emit("room_history",history)

// })

// })

// /* API */

// app.get("/api/rooms", async(req,res)=>{
// const rooms = await Room.find()
// res.json(rooms)
// })

// app.get("/cleanup-time",(req,res)=>{
// res.json({ nextCleanupTime })
// })

// app.get("/admin/online-users",(req,res)=>{
// const list = Object.values(users).map(u=>u.nickname)
// res.json([...new Set(list)])
// })

// app.get("/admin/room-counts",(req,res)=>{

// const counts = {}

// Object.values(users).forEach(user=>{
// user.rooms.forEach(room=>{
// if(!counts[room]) counts[room]=0
// counts[room]++
// })
// })

// res.json(counts)
// })

// app.get("/check-nickname/:name",(req,res)=>{
// const name = req.params.name.toLowerCase()
// res.json({exists:onlineUsers.has(name)})
// })

// /* START TIMER */
// // startCleanupTimer()

// cleanupService(io)

// server.listen(3000,()=>{
// console.log("Server running on port 3000")
// })







require("dotenv").config()

const express = require("express")
const http = require("http")
const { Server } = require("socket.io")
const mongoose = require("mongoose")
const cors = require("cors")
const cloudinary = require("cloudinary").v2

const Room = require("./models/Room")
const Message = require("./models/Message")
const PrivateMessage = require("./models/PrivateMessage")

const uploadRoute = require("./routes/upload")
const deleteImageRoute = require("./routes/deleteImage")
const deleteChatRoute = require("./routes/deletePrivateChat")

const cleanupService = require("./services/cleanupService")
const adminRoutes = require("./routes/admin")
const confessionRoutes = require("./routes/confessions")
const itExperienceRoutes = require("./routes/itExperiences")
const jobRoutes = require("./routes/jobs")

const app = express()

const path = require("path")

app.use(express.static(path.join(__dirname, "public")))

app.use(cors())
app.use(express.json())

app.use("/upload", uploadRoute)
app.use("/delete-image", deleteImageRoute)
app.use("/delete-chat", deleteChatRoute)

app.use("/admin", adminRoutes)
app.use("/confessions", confessionRoutes)
app.use("/it-experiences", itExperienceRoutes)
app.use("/jobs", jobRoutes)

app.get("/check-nickname/:name",(req,res)=>{
const name = req.params.name.toLowerCase()
res.json({exists:onlineUsers.has(name)})
})

/* ------------------ MONGO ------------------ */

mongoose.connect(process.env.MONGO_URI)
.then(()=>console.log("MongoDB connected"))
.catch(err=>console.log(err))

/* 🔥 GLOBAL TIMER */
let nextCleanupTime = Date.now() + (60 * 60 * 1000)

/* 🔥 AUTO DELETE + TIMER */
// const startCleanupTimer = () => {

//   setInterval(async () => {

//     try {

//       const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)

//       const result = await Message.deleteMany({
//         createdAt: { $lt: oneHourAgo }
//       })

//       console.log("🧹 Deleted:", result.deletedCount)

//       nextCleanupTime = Date.now() + (60 * 60 * 1000)

//       io.emit("cleanup_timer", nextCleanupTime)

//     } catch (err) {
//       console.log("Cleanup error:", err)
//     }

//   }, 60 * 60 * 1000)

// }

/* ------------------ SERVER ------------------ */

const server = http.createServer(app)

const io = new Server(server,{
cors:{origin:"*"}
})

app.set("io", io)

/* ------------------ USERS ------------------ */

const users = {}
const onlineUsers = new Set()

const emitRoomCounts = () => {
const counts = {}

Object.values(users).forEach(user=>{
user.rooms.forEach(room=>{
if(!counts[room]) counts[room]=0
counts[room]++
})
})

io.emit("room_counts_update",counts)
}

/* ------------------ SOCKET ------------------ */

io.on("connection",(socket)=>{

console.log("User connected:",socket.id)

/* SEND TIMER ON CONNECT */
socket.emit("cleanup_timer", nextCleanupTime)

/* JOIN ROOM */

socket.on("join_room", async ({nickname,room})=>{

const normalized = nickname.toLowerCase()

if(!users[socket.id]){
  users[socket.id] = { nickname, normalized, rooms:[] }
}

if(!users[socket.id].rooms.includes(room)){
  users[socket.id].rooms.push(room)
  socket.join(room)

  socket.to(room).emit("system_event",{
    type:"join",
    message:`${nickname} joined the room`
  })
}

onlineUsers.add(nickname.toLowerCase())
io.emit("online_users",[...onlineUsers])

const history = await Message.find({room})
.sort({createdAt:1})
.limit(100)

socket.emit("room_history",history)

const roomUsers = Object.values(users)
.filter(u=>u.rooms.includes(room))
.map(u=>u.nickname)

io.to(room).emit("room_users",roomUsers)

emitRoomCounts()

})

/* ROOM MESSAGE */

socket.on("room_message", async (data)=>{

const msg = new Message(data)
await msg.save()

io.to(data.room).emit("room_message",msg)

socket.broadcast.emit("room_notification",{
room:data.room,
nickname:data.nickname
})

})

/* TYPING */

socket.on("room_typing",(data)=>{
socket.to(data.room).emit("room_typing",{nickname:data.nickname})
})

/* PRIVATE TYPING */
socket.on("private_typing",(data)=>{

let receiverSocket = null

for(const id in users){
if(users[id].nickname === data.to){
receiverSocket = id
break
}
}

// send typing ONLY to receiver
if(receiverSocket){
io.to(receiverSocket).emit("private_typing",{
from: data.from
})
}

})

/* PRIVATE */

socket.on("private_message", async (data)=>{

const msg = new PrivateMessage(data)
await msg.save()

let receiverSocket = null

for(const id in users){
if(users[id].nickname === data.to){
receiverSocket = id
break
}
}

socket.emit("private_message",msg)

if(receiverSocket){
io.to(receiverSocket).emit("private_message",msg)
}

})

socket.on("load_private_messages", async ({from,to})=>{

const msgs = await PrivateMessage.find({
$or:[
{from,to},
{from:to,to:from}
],
deletedBy:{ $ne: from }
})

socket.emit("private_history",msgs)

})

/* ADMIN */

socket.on("kick_user",(data)=>{
for(const id in users){
if(users[id].nickname === data.target){
io.to(id).emit("kicked")
io.sockets.sockets.get(id)?.disconnect(true)
}
}
})

socket.on("admin_broadcast",(data)=>{
io.emit("system_event",{
type:"broadcast",
message:`[ADMIN]: ${data.message}`
})
})

/* LOGOUT */

socket.on("user_logout",(nickname)=>{
onlineUsers.delete(nickname.toLowerCase())
io.emit("online_users",[...onlineUsers])
})

/* DISCONNECT */

// socket.on("disconnect",()=>{

// const user = users[socket.id]
// if(!user) return

// onlineUsers.delete(user.nickname)
// io.emit("online_users",[...onlineUsers])

// user.rooms.forEach(room=>{

// const roomUsers = Object.values(users)
// .filter(u=>u.rooms.includes(room) && u.nickname !== user.nickname)
// .map(u=>u.nickname)

// io.to(room).emit("room_users",roomUsers)

// socket.to(room).emit("system_event",{
// type:"leave",
// message:`${user.nickname} left`
// })

// })

// delete users[socket.id]

// emitRoomCounts()

// })

socket.on("disconnect", async ()=>{

const user = users[socket.id]
if(!user) return

const nickname = user.nickname

/* ------------------ 🔥 NEW: AUTO DELETE PRIVATE CHAT ------------------ */

try{

const messages = await PrivateMessage.find({
$or:[
{from:nickname},
{to:nickname}
]
})

for(const msg of messages){

// mark as deleted for this user
if(!msg.deletedBy.includes(nickname)){
msg.deletedBy.push(nickname)
await msg.save()
}

// if BOTH users deleted → remove permanently
if(msg.deletedBy.length >= 2){

if(msg.image){
const parts = msg.image.split("/")
const publicId = parts[parts.length-1].split(".")[0]
await cloudinary.uploader.destroy(`chat_images/${publicId}`)
}

await PrivateMessage.deleteOne({_id:msg._id})

}

}

console.log("🧹 Private chats cleared for:", nickname)

}catch(err){
console.log("Private cleanup error:",err)
}

/* ------------------ EXISTING CODE ------------------ */

onlineUsers.delete(user.nickname.toLowerCase())
io.emit("online_users",[...onlineUsers])

user.rooms.forEach(room=>{

const roomUsers = Object.values(users)
.filter(u=>u.rooms.includes(room) && u.nickname !== user.nickname)
.map(u=>u.nickname)

io.to(room).emit("room_users",roomUsers)

socket.to(room).emit("system_event",{
type:"leave",
message:`${user.nickname} left`
})

})

delete users[socket.id]

emitRoomCounts()

})

socket.on("get_room_history", async (room)=>{

const history = await Message.find({room})
.sort({createdAt:1})
.limit(100)

socket.emit("room_history",history)

})

})

/* API */

app.get("/api/rooms", async(req,res)=>{
const rooms = await Room.find()
res.json(rooms)
})

app.get("/cleanup-time",(req,res)=>{
res.json({ nextCleanupTime })
})

app.get("/admin/online-users",(req,res)=>{
const list = Object.values(users).map(u=>u.nickname.toLowerCase())
res.json([...new Set(list)])
})

app.get("/admin/room-counts",(req,res)=>{

const counts = {}

Object.values(users).forEach(user=>{
user.rooms.forEach(room=>{
if(!counts[room]) counts[room]=0
counts[room]++
})
})

res.json(counts)
})

app.get("/check-nickname/:name",(req,res)=>{
const name = req.params.name.toLowerCase()
res.json({exists:onlineUsers.has(name)})
})

/* START TIMER */
// startCleanupTimer()

cleanupService(io)

server.listen(3000,()=>{
console.log("Server running on port 3000")
})




