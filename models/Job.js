const mongoose = require("mongoose")

const JobSchema = new mongoose.Schema({

company:{
type:String,
required:true
},

title:{
type:String,
required:true
},

experience:{
type:String
},

location:{
type:String
},

lastDate:{
type:String
},

image:{
type:String
},

applyLink:{
type:String
},

createdAt:{
type:Date,
default:Date.now
}

})

module.exports = mongoose.model("Job",JobSchema)
