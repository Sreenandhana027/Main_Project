const mongoose=require('mongoose')

const userSchema=mongoose.Schema({
    username:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true
    },
    bio:{
        type:String,
        required:false
    },
    phone:{
        type:String,
        required:false
    },
    profile:{
        type:String,
        required:false
    },
    shoppingProfile: {
        name: { type: String, default: "" },
        email: { type: String, default: "" },
        phone: { type: String, default: "" },
        address: { type: String, default: "" },
        landmark: { type: String, default: "" },
        city: { type: String, default: "" },
        state: { type: String, default: "" },
        zip: { type: String, default: "" },
        addressLabel: { type: String, default: "Home" },
        deliveryPreference: { type: String, default: "standard" },
        deliveryNotes: { type: String, default: "" },
    },
   role:{
   type:String,
   default:"user"
},
    lastLoginAt: {
        type: Date
    }
}, { timestamps: true })
module.exports=mongoose.model('User',userSchema)