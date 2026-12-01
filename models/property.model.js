const mongoose = require('mongoose');
const Schema = mongoose.Schema;


const propertyDetailsSchema = new Schema({
    facing: {
        type: String,
        enum: [
            'North',
            'South',
            'East',
            'West',
            'Northeast(NE)',
            'Northwest(NW)',
            'Southwest(SW)',
            'Southeast(SE)'
        ]
    },

    bhk: {
        type: String,
        enum: ['1RK', '1BHK', '2BHK', '3BHK', '4BHK+']
    },

    furnishType: {
        type: String,
        enum: [
            'Fully Furnished',
            'Semi Furnished',
            'Unfurnished'
        ]
    },

    propertySettlement: {
        type: String,
        enum: [
            'City',
            'Town',
            'Rural'
        ]
    },

    size: {
        value: {
            type: Number,
            default: 0
        },
        unit: {
            type: String,
            enum: [
                'sq.ft',
                'acre',
                'cent',
                'sq.yd',
                'sq.mt'
            ]
        }
    },


    numberOfFloors: {
        type: Number,
        default: 0
    },

    balcony: {
        type: Boolean,
        default: false
    },

    carParking: {
        type: Boolean,
        default: false
    },
    lift: {
        type: Boolean,
        default: false
    },
    powerbackUp: {
        type: Boolean,
        default: false
    },
    security: {
        type: Boolean,
        default: false
    },
    wifi: {
        type: Boolean,
        default: false
    },

    ageOfBuilding: {
        type: Number,
        default: 0
    },


    availableFrom: Date,
    waterSource: {
        type: String,
        enum: [
            'Borewell',
            'Corporation',
            'Both',
            'No'
        ]
    },


    roadType: {
        type: String,
        enum: [
            'Tar Road',
            'Cement Road',
            'Sand Road'
        ]
    },


    nearbyLandmarks: [
        {
            type: String
        }
    ]
}, { _id: false });


const financialDetailsSchema = new Schema({

    price: {
        type: Number,
        required: true
    },


    duration: {
        type: String,
        default: ""
    },


    priceNegotiable: {
        type: Boolean,
        default: false
    },


    description: {
        type: String,
        maxlength: 1000
    },

}, { _id: false });



const documentsSchema = new Schema({

    motherDocument: String,
    saleDeed: String,
    encumbranceCertificate: String,
    tslr: String,
    patta: String,
    layoutMap: String
}, { _id: false });




const propertySchema = new Schema({

    propertyCode: {
        type: String,
        unique: true,
        trim: true,
        required: true
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    host: {
        name: {
            type: String,
            required: true
        },
        mobile: {
            type: String,
            required: true
        }
    },


    stats: {
        views: {
            type: Number,
            default: 0
        }, 
        shares: {
            type: Number,
            default: 0
        },
        favourites: {
            type: Number,
            default: 0
        },
        enquiries: {
            type: Number,
            default: 0
        },
        calls: {
            type: Number,
            default: 0
        }
    },

    //Stepper 1 
    role: {
        type: String,
        enum: [
            'Owner',
            'Builder'
        ],
        default: 'Owner'
    },
    propertyFor: {
        type: String,
        enum: [
            'Sale',
            'Rent',
            'Lease'
        ],
        required: true
    },


    propertyType: {
        type: String,
        enum: [
            'Independent House',
            'Residential Apartment',
            'Villa',
            'Farm House',
            'Commercial Building',
            'Industrial / Warehouse',
            'Plot',
            'Agricultural Land'
        ],
        required: true
    },


    location: {
        address: {
            type: String,
            default: ""
        },
        latitude: Number,
        longitude: Number
    },


    // Stepper 2
    propertyDetails: propertyDetailsSchema,

    // Stepper 3
    propertyImages: [
        {
            type: String
        }
    ],

    // Stepper 4
    financialDetails: financialDetailsSchema,

    // Stepper 5
    documentsDetails: documentsSchema,

    status: {
        type: String,
        enum: [
            'Pending',
            'Approved',
            'Rejected',
            'Sold',
            'Rented'
        ],
        default: 'Pending'
    },
    rejectedReason : String,

    isActive: {
        type: Boolean,
        default: true
    },

    currentStep: {
        type: Number,
        default: 1
    },

    isCompleted: {
        type: Boolean,
        default: false
    },


}, {
    timestamps: true
});


propertySchema.index({ "location.address": 1 });
propertySchema.index({ propertyType: 1, propertyFor: 1 });
propertySchema.index({ "location.address": "text", propertyType: "text" });
module.exports = mongoose.model('Property', propertySchema);