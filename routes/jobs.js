const express = require("express")
const router = express.Router()

const Job = require("../models/Job")

/* CREATE JOB */

router.post("/", async(req,res)=>{

try{

const job = await Job.create(req.body)

res.json(job)

}catch(err){

res.status(500).json({error:"Failed to create job"})

}

})

/* GET ALL JOBS */

router.get("/", async(req,res)=>{

try{

const jobs = await Job.find().sort({createdAt:-1})

res.json(jobs)

}catch(err){

res.status(500).json({error:"Failed to load jobs"})

}

})

/* DELETE JOB */

router.delete("/:id", async(req,res)=>{

try{

await Job.findByIdAndDelete(req.params.id)

res.json({success:true})

}catch(err){

res.status(500).json({error:"Delete failed"})

}

})

module.exports = router
