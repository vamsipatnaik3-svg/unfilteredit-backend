const express = require("express")
const router = express.Router()
const multer = require("multer")
const cloudinary = require("cloudinary").v2

const storage = multer.memoryStorage()
const upload = multer({ storage })

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_KEY,
  api_secret: process.env.CLOUD_SECRET
})

router.post("/", upload.single("image"), async (req,res)=>{

  try{

    console.log("UPLOAD ROUTE HIT")

    const file = req.file

    if(!file){
      return res.status(400).json({error:"No image"})
    }

    console.log("Uploading to Cloudinary...")

    const result = await new Promise((resolve,reject)=>{

      const stream = cloudinary.uploader.upload_stream(
        { folder:"chat_images" },
        (error,result)=>{
          if(error) reject(error)
          else resolve(result)
        }
      )

      stream.end(file.buffer)

    })

    console.log("Cloudinary URL:", result.secure_url)

    res.json({
      url: result.secure_url
    })

  }catch(err){

    console.error("UPLOAD ERROR:",err)
    res.status(500).json({error:"Upload failed"})

  }

})

module.exports = router