const mongoose = require("mongoose")

const MessageSchema = new mongoose.Schema({

room:String,
nickname:String,
message:String,

image:{
type:String,
default:null
}

},{timestamps:true})

module.exports = mongoose.model("Message",MessageSchema)