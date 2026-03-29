const express = require("express")
const router = express.Router()

const Feedback = require("../models/Feedback")

// SAVE FEEDBACK
router.post("/", async (req,res)=>{

try{

const feedback = new Feedback({
message:req.body.message
})

await feedback.save()

res.json({success:true})

}catch(err){

console.log(err)

res.status(500).json({error:"failed to save feedback"})

}

})


// GET ALL FEEDBACK (ADMIN)
router.get("/", async (req,res)=>{

try{

const feedbacks = await Feedback.find().sort({createdAt:-1})

res.json(feedbacks)

}catch(err){

res.status(500).json({error:"failed"})

}

})


// DELETE FEEDBACK
router.delete("/:id", async (req,res)=>{

try{

await Feedback.findByIdAndDelete(req.params.id)

res.json({success:true})

}catch(err){

res.status(500).json({error:"delete failed"})

}

})

module.exports = router