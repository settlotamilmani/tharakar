const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userSchema = new Schema({
    mobile: {
        type: String,
        unique: true
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    name: String,
    fcm :String,
})

module.exports = mongoose.model('User', userSchema)