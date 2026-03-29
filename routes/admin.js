const express = require("express")
const router = express.Router()

const Room = require("../models/Room")
const PinnedMessage = require("../models/PinnedMessage")

/* LOGIN */

router.post("/login",(req,res)=>{
const {username,password} = req.body

if(username===process.env.ADMIN_USER&& password===process.env.ADMIN_PASS){
return res.json({success:true})
}

res.status(401).json({error:"Invalid credentials"})
})

/* ROOMS */

router.get("/rooms", async(req,res)=>{
try{
const rooms = await Room.find()
res.json(rooms)
}catch{
res.status(500).json({error:"Failed"})
}
})

/* PIN MESSAGE */

router.post("/pin-message", async(req,res)=>{

const {room,message,isGlobal} = req.body

try{

let pin

if(isGlobal){

await PinnedMessage.deleteMany({ isGlobal:true })

pin = await PinnedMessage.create({
message,
isGlobal:true,
room:null
})

}else{

await PinnedMessage.deleteMany({
room,
isGlobal:false
})

pin = await PinnedMessage.create({
message,
room,
isGlobal:false
})

}

const io = req.app.get("io")
io.emit("pin_updated")

res.json(pin)

}catch{
res.status(500).json({error:"Pin failed"})
}
})

/* GET PINS */

router.get("/pins", async(req,res)=>{

const {room} = req.query

try{

const globalPin = await PinnedMessage.findOne({isGlobal:true})
const roomPin = await PinnedMessage.findOne({room})

res.json({
global:globalPin,
room:roomPin
})

}catch{
res.status(500).json({error:"Failed"})
}
})

/* UNPIN */

router.post("/unpin", async(req,res)=>{

const {room,isGlobal} = req.body

try{

if(isGlobal){
await PinnedMessage.deleteMany({isGlobal:true})
}else{
await PinnedMessage.deleteMany({room})
}

const io = req.app.get("io")
io.emit("pin_updated")

res.json({success:true})

}catch{
res.status(500).json({error:"Unpin failed"})
}
})

module.exports = router


/* ADD ROOM */

router.post("/rooms", async (req,res)=>{

try{

const { name, slug } = req.body

if(!name || !slug){
return res.status(400).json({error:"Name & slug required"})
}

const exists = await Room.findOne({ slug })

if(exists){
return res.status(400).json({error:"Room already exists"})
}

const room = await Room.create({ name, slug })

res.json(room)

}catch(err){
console.log(err)
res.status(500).json({error:"Failed to create room"})
}

})

/* DELETE ROOM */

router.delete("/rooms/:id", async (req,res)=>{

try{

const room = await Room.findById(req.params.id)

if(!room){
return res.status(404).json({error:"Room not found"})
}

/* 🔥 DELETE ALL MESSAGES OF ROOM */
const Message = require("../models/Message")

await Message.deleteMany({ room: room.slug })

await Room.deleteOne({ _id: room._id })

res.json({success:true})

}catch(err){
console.log(err)
res.status(500).json({error:"Delete failed"})
}

})