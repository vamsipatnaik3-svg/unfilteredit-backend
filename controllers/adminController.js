const Admin = require("../models/Admin")
const Room = require("../models/Room")

/* ADMIN LOGIN */

exports.adminLogin = async(req,res)=>{

try{

const {username,password} = req.body

const admin = await Admin.findOne({username,password})

if(!admin){
return res.status(401).json({error:"Invalid credentials"})
}

res.json({success:true})

}catch(err){

console.log(err)

res.status(500).json({error:"Server error"})

}

}

/* GET ROOMS */

exports.getRooms = async(req,res)=>{

try{

const rooms = await Room.find()

res.json(rooms)

}catch(err){

res.status(500).json({error:"Failed to fetch rooms"})

}

}

/* CREATE ROOM */

exports.createRoom = async(req,res)=>{

try{

const {name,slug} = req.body

const room = new Room({name,slug})

await room.save()

res.json(room)

}catch(err){

res.status(500).json({error:"Failed to create room"})

}

}

/* DELETE ROOM */

exports.deleteRoom = async(req,res)=>{

try{

await Room.findByIdAndDelete(req.params.id)

res.json({success:true})

}catch(err){

res.status(500).json({error:"Failed to delete room"})

}

}