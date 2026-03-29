const mongoose = require("mongoose")

const commentSchema = new mongoose.Schema({
text:String,
createdAt:{
type:Date,
default:Date.now
}
})

const confessionSchema = new mongoose.Schema({

title:{
type:String,
required:true,
maxlength:120
},

slug:{
type:String,
required:true
},

content:{
type:String,
required:true,
maxlength:5000
},

sessionId:String,

likes:{
type:Number,
default:0
},

likedBy:[String],

comments:[commentSchema],

createdAt:{
type:Date,
default:Date.now,
expires:"30d"
}

})

module.exports = mongoose.model("Confession",confessionSchema)
