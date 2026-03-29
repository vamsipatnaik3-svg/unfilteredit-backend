const Room = require("../models/Room")

/* GET ALL ROOMS */

exports.getRooms = async(req,res)=>{

try{

const rooms = await Room.find()

res.json(rooms)

}catch(err){

res.status(500).json({error:"Server error"})

}

}