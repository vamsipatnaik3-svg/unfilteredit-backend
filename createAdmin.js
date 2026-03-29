require("dotenv").config()
const mongoose = require("mongoose")
const Admin = require("./models/Admin")

mongoose.connect(process.env.MONGO_URI)

async function createAdmin(){

const admin = new Admin({
username:"UnfilteredITAdmin",
password:"SuperSecure123"
})

await admin.save()

console.log("Admin created")

process.exit()

}

createAdmin()