// const cron = require("node-cron")
// const Message = require("../models/Message")
// const PrivateMessage = require("../models/PrivateMessage")
// let ioInstance = null
// const cloudinary = require("cloudinary").v2

// module.exports = () => {

// console.log("Cleanup service started")

// /* RUN EVERY 10 MINUTES */

// cron.schedule("*/10 * * * *", async ()=>{

// try{

// const now = new Date()

// /* ROOM MESSAGE CLEANUP (1 HOUR) */

// const oneHourAgo = new Date(now - 60*60*1000)

// const oldRoomMessages = await Message.find({
// createdAt:{$lt:oneHourAgo}
// })

// for(const msg of oldRoomMessages){

// if(msg.image){

// const parts = msg.image.split("/")
// const publicId = parts[parts.length-1].split(".")[0]

// await cloudinary.uploader.destroy(`chat_images/${publicId}`)

// }

// }

// await Message.deleteMany({
// createdAt:{$lt:oneHourAgo}
// })

// console.log("Old room messages deleted")

// /* PRIVATE CHAT CLEANUP (24 HOURS) */

// const oneDayAgo = new Date(now - 24*60*60*1000)

// const oldPrivateMessages = await PrivateMessage.find({
// createdAt:{$lt:oneDayAgo}
// })

// for(const msg of oldPrivateMessages){

// if(msg.image){

// const parts = msg.image.split("/")
// const publicId = parts[parts.length-1].split(".")[0]

// await cloudinary.uploader.destroy(`chat_images/${publicId}`)

// }

// }

// await PrivateMessage.deleteMany({
// createdAt:{$lt:oneDayAgo}
// })

// console.log("Old private messages deleted")

// }catch(err){

// console.log("Cleanup error:",err)

// }

// })

// }

const cron = require("node-cron")
const Message = require("../models/Message")
const PrivateMessage = require("../models/PrivateMessage")
const cloudinary = require("cloudinary").v2

// 🔥 STORE IO INSTANCE
let ioInstance = null

module.exports = (io) => {

ioInstance = io

console.log("Cleanup service started")

/* RUN EVERY 10 MINUTES */
cron.schedule("*/10 * * * *", async ()=>{

try{

const now = new Date()

/* ================= ROOM MESSAGE CLEANUP (1 HOUR) ================= */

const oneHourAgo = new Date(now - 60 * 60 * 1000)

const oldRoomMessages = await Message.find({
createdAt: { $lt: oneHourAgo }
})

for(const msg of oldRoomMessages){

if(msg.image){

try{
const parts = msg.image.split("/")
const publicId = parts[parts.length - 1].split(".")[0]

await cloudinary.uploader.destroy(`chat_images/${publicId}`)
}catch(err){
console.log("Cloudinary delete error:", err)
}

}

}

const result = await Message.deleteMany({
createdAt: { $lt: oneHourAgo }
})

console.log("🧹 Room messages deleted:", result.deletedCount)

/* ================= PRIVATE CHAT CLEANUP (24 HOURS) ================= */

const oneDayAgo = new Date(now - 24 * 60 * 60 * 1000)

const oldPrivateMessages = await PrivateMessage.find({
createdAt: { $lt: oneDayAgo }
})

for(const msg of oldPrivateMessages){

if(msg.image){

try{
const parts = msg.image.split("/")
const publicId = parts[parts.length - 1].split(".")[0]

await cloudinary.uploader.destroy(`chat_images/${publicId}`)
}catch(err){
console.log("Cloudinary delete error:", err)
}

}

}

const privateResult = await PrivateMessage.deleteMany({
createdAt: { $lt: oneDayAgo }
})

console.log("🧹 Private messages deleted:", privateResult.deletedCount)

/* ================= 🔥 TIMER SYNC ================= */

// 🔥 IMPORTANT: sync frontend timer AFTER cleanup
if(ioInstance){
const nextTime = Date.now() + (60 * 60 * 1000)
ioInstance.emit("cleanup_timer", nextTime)
}

}catch(err){
console.log("Cleanup error:", err)
}

})

}