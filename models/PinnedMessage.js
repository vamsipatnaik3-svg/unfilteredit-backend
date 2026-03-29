const mongoose = require("mongoose")

const pinnedSchema = new mongoose.Schema({

room:{
type:String,
default:null
},

message:{
type:String,
required:true
},

isGlobal:{
type:Boolean,
default:false
},

createdAt:{
type:Date,
default:Date.now
}

})

module.exports = mongoose.model("PinnedMessage", pinnedSchema)