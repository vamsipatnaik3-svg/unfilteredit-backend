const mongoose = require("mongoose")

const commentSchema = new mongoose.Schema({
text:String,
createdAt:{
type:Date,
default:Date.now
}
})

const ITExperienceSchema = new mongoose.Schema({

title:{
type:String,
required:true,
maxlength:150
},

content:{
type:String,
required:true,
maxlength:5000
},

slug:{
type:String,
unique:true
},

likes:{
type:Number,
default:0
},

likedBy:[
{
type:String
}
],

comments:[commentSchema],

createdAt:{
type:Date,
default:Date.now
}

})

module.exports = mongoose.model("ITExperience",ITExperienceSchema)
