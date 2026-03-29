const express = require("express")
const router = express.Router()

const Confession = require("../models/Confession")

/* GET ALL CONFESSIONS */

router.get("/",async(req,res)=>{

try{

const confessions = await Confession.find()
.sort({createdAt:-1})

res.json(confessions)

}catch(err){

res.status(500).json({error:"Failed to load confessions"})

}

})

/* GET SINGLE CONFESSION */

router.get("/:slug",async(req,res)=>{

try{

const confession = await Confession.findOne({
slug:req.params.slug
})

res.json(confession)

}catch(err){

res.status(500).json({error:"Failed to load confession"})

}

})

/* POST CONFESSION */

router.post("/",async(req,res)=>{

const {title,content,sessionId} = req.body

try{

let slug = title
.toLowerCase()
.replace(/[^a-z0-9]+/g,"-")
.replace(/(^-|-$)/g,"")

/* prevent duplicate slugs */

let existing = await Confession.findOne({slug})

if(existing){
slug = slug + "-" + Date.now()
}

const confession = await Confession.create({
title,
slug,
content,
sessionId
})

res.json(confession)

}catch(err){

console.log(err)

res.status(500).json({error:"Failed to post confession"})

}

})

/* LIKE */

router.post("/:id/like",async(req,res)=>{

const {sessionId} = req.body

try{

const confession = await Confession.findById(req.params.id)

if(!confession){
return res.status(404).json({error:"Confession not found"})
}

/* IF USER ALREADY LIKED → REMOVE LIKE */

if(confession.likedBy.includes(sessionId)){

confession.likes -= 1

confession.likedBy = confession.likedBy.filter(
id => id !== sessionId
)

}else{

/* ADD LIKE */

confession.likes += 1
confession.likedBy.push(sessionId)

}

await confession.save()

res.json(confession)

}catch(err){

console.log(err)

res.status(500).json({error:"Like failed"})

}

})


/* COMMENT */

router.post("/:id/comment",async(req,res)=>{

const {text} = req.body

try{

const confession = await Confession.findById(req.params.id)

confession.comments.push({text})

await confession.save()

res.json(confession)

}catch(err){

res.status(500).json({error:"Comment failed"})

}

})

module.exports = router
