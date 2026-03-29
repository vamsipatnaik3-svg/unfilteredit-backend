const mongoose = require("mongoose")

const PrivateMessageSchema = new mongoose.Schema({

from:{
type:String,
required:true
},

to:{
type:String,
required:true
},

message:{
type:String
},

image:{
type:String
},

/* DELETE TRACKING */

deletedBy:[String]

},{
timestamps:true
})

module.exports = mongoose.model("PrivateMessage",PrivateMessageSchema)