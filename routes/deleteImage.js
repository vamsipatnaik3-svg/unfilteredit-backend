const express = require("express")
const router = express.Router()
const cloudinary = require("cloudinary").v2
const PrivateMessage = require("../models/PrivateMessage")

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_KEY,
  api_secret: process.env.CLOUD_SECRET
})

router.post("/", async (req,res)=>{

try{

const { imageUrl, messageId } = req.body

if(!imageUrl || !messageId){
return res.status(400).json({error:"Missing imageUrl or messageId"})
}

/* find message */

const message = await PrivateMessage.findById(messageId)

if(!message){
return res.status(404).json({error:"Message not found"})
}

/* extract cloudinary public id safely */

const urlParts = imageUrl.split("/")
const file = urlParts[urlParts.length - 1]
const folder = urlParts[urlParts.length - 2]
const publicId = `${folder}/${file.split(".")[0]}`

/* delete from cloudinary */

await cloudinary.uploader.destroy(publicId)

/* delete message from database */

await PrivateMessage.deleteOne({ _id: messageId })

/* notify all clients */

const io = req.app.get("io")

io.emit("image_deleted",{
messageId
})

return res.json({
success:true,
messageId
})

}catch(err){

console.error("Image delete error:",err)

return res.status(500).json({
error:"Delete failed"
})

}

})

module.exports = router