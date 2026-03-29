const express = require("express")
const router = express.Router()

const PrivateMessage = require("../models/PrivateMessage")
const cloudinary = require("cloudinary").v2

router.post("/", async (req,res)=>{

try{

const {user1,user2} = req.body

const messages = await PrivateMessage.find({
$or:[
{from:user1,to:user2},
{from:user2,to:user1}
]
})

for(const msg of messages){

/* ADD USER TO deletedBy */

if(!msg.deletedBy.includes(user1)){

msg.deletedBy.push(user1)

await msg.save()

}

/* IF BOTH USERS DELETED */

if(msg.deletedBy.includes(user1) && msg.deletedBy.includes(user2)){

/* DELETE IMAGE */

if(msg.image){

const parts = msg.image.split("/")
const publicId = parts[parts.length-1].split(".")[0]

await cloudinary.uploader.destroy(`chat_images/${publicId}`)

}

/* DELETE MESSAGE */

await PrivateMessage.deleteOne({_id:msg._id})

}

}

res.json({success:true})

}catch(err){

console.log(err)
res.status(500).json({error:"Delete failed"})

}

})

module.exports = router