const mongoose =  require('mongoose');

const propertyAnalyticsSchema = new mongoose.Schema({

    propertyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Property"
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    action: {
        type: String,
        enum: [
            "VIEW",
            "SHARE",
            "FAVOURITE",
            "CALL",
            "WHATSAPP",
            "ENQUIRY"
        ]
    },

    deviceId: String,

    platform: String,

    appVersion: String,

    createdAt: {
        type: Date,
        default: Date.now
    }

});

module.exports =  mongoose.model("PropertyAnalytics", propertyAnalyticsSchema);