const express = require("express")
const router = express.Router()

const ITExperience = require("../models/ITExperience")

const slugify = (text)=>{
return text
.toLowerCase()
.replace(/[^\w ]+/g,"")
.replace(/ +/g,"-")
}

/* CREATE POST */

router.post("/", async(req,res)=>{

try{

const {title,content} = req.body

const slug = slugify(title)

const post = await ITExperience.create({
title,
content,
slug
})

res.json(post)

}catch(err){

res.status(500).json({error:"Create failed"})

}

})

/* GET ALL POSTS */

router.get("/", async(req,res)=>{

try{

const posts = await ITExperience.find()
.sort({createdAt:-1})

res.json(posts)

}catch(err){

res.status(500).json({error:"Failed to load experiences"})

}

})

/* GET SINGLE POST (supports slug OR id) */

router.get("/:slug", async(req,res)=>{

try{

const param = req.params.slug

let post = null

/* try slug */

post = await ITExperience.findOne({ slug:param })

/* fallback to id */

if(!post){

post = await ITExperience.findById(param)

}

if(!post){

return res.status(404).json({error:"Post not found"})

}

res.json(post)

}catch(err){

res.status(500).json({error:"Server error"})

}

})

/* LIKE / UNLIKE */

router.post("/:id/like", async(req,res)=>{

try{

const {sessionId} = req.body

const post = await ITExperience.findById(req.params.id)

if(post.likedBy.includes(sessionId)){

post.likes--
post.likedBy = post.likedBy.filter(id=>id!==sessionId)

}else{

post.likes++
post.likedBy.push(sessionId)

}

await post.save()

res.json(post)

}catch(err){

res.status(500).json({error:"Like failed"})

}

})

/* COMMENT */

router.post("/:id/comment", async(req,res)=>{

try{

const {text} = req.body

const post = await ITExperience.findById(req.params.id)

post.comments.push({text})

await post.save()

res.json(post)

}catch(err){

res.status(500).json({error:"Comment failed"})

}

})

module.exports = router
