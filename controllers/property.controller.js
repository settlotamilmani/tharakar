const mongoose = require('mongoose');
const propertyModel = require('../models/property.model');
const counterModel = require('../models/counter.model');
const userModel = require('../models/user.model');
const notificationController = require('../controllers/notification.controller');
const { uploadPropertyImage, uploadPropertyDocument } = require('../services/cloudinary.service');


const errorResponse = (err, res) => {
    console.log("err ==> ", err);
    return res.status(500).json({ message: "internal Server Error" })
}



const generatePropertyCode = async () => {
    try {
        const counter = await counterModel.findOneAndUpdate({ name: "property" }, { $inc: { seq: 1 } }, { new: true, upsert: true });
        const propertyCode = `KRY-PROP-${String(counter.seq).padStart(6, "0")}`;
        return propertyCode;

    } catch (err) {
        throw err;
    }
};



//create from Step 1 basic Details
const saveStepOne = async (req, res) => {
    try {
        const id = req.body.id;
        const name = req.query.name || req.body.name || (req.body.host && req.body.host.name) || 'Property Owner';
        const mobile = req.query.mobile || req.body.mobile || (req.body.host && req.body.host.mobile) || '9876543210';
        const host = { name, mobile };

        let parsedLocation = req.body.location;
        if (typeof parsedLocation === 'string') {
            try {
                parsedLocation = JSON.parse(parsedLocation);
            } catch (e) {
                parsedLocation = { address: req.body.location || "" };
            }
        }

        const payload = {
            propertyCode: await generatePropertyCode(),
            host,
            userId: req.body.userId,
            role: req.body.role || 'Owner',
            propertyFor: req.body.propertyFor || 'Sell',
            propertyType: req.body.propertyType || 'Residential Apartment',
            location: parsedLocation || { address: "" },
            currentStep: 1,
            isCompleted: false
        }
        if (id) {
            const Updatedpayload = {
                ...res.body,
                host,
                userId: req.body.userId,
                role: req.body.role || 'Owner',
                propertyFor: req.body.propertyFor || 'Sell',
                propertyType: req.body.propertyType || 'Residential Apartment',
                location: parsedLocation || { address: "" },
                currentStep: 1,
                isCompleted: false
            }
            const updatedPayload = await propertyModel.findByIdAndUpdate(
                id,
                { $set: { Updatedpayload } },
                { new: true, runValidators: true }
            );

            return res.status(200).json({
                message: "Basic Details Saved",
                data: updatedPayload,
                id: updatedPayload._id
            });
        }
        const newProperty = new propertyModel(payload);
        await newProperty.save();
        return res.status(200).json({
            message: "Basic Details Saved",
            data: newProperty,
            id: newProperty._id
        });

    } catch (err) {
        errorResponse(err, res)
    }
}


//create from Step 2 property   Details
const saveStepTwo = async (req, res) => {
    try {
        const { id } = req.params;
        let propertyDetails = { ...req.body };
        if (req.body.size) {
            propertyDetails.size = typeof req.body.size === 'string' ? JSON.parse(req.body.size) : req.body.size;
        }

        const propertyDetailsPayload = await propertyModel.findByIdAndUpdate(
            id,
            { $set: { propertyDetails: propertyDetails, currentStep: 2 } },
            { new: true, runValidators: true }
        );

        if (!propertyDetailsPayload) {
            return res.status(404).json({ message: "Property not found" });
        }

        return res.status(200).json({
            message: "Property Details Saved",
            data: propertyDetailsPayload
        });
    } catch (err) {
        errorResponse(err, res);
    }
};


//create from Step 3 property Images
const saveStepThree = async (req, res) => {
    try {
        const { id } = req.params;

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: "No images were uploaded." });
        }

        const property = await propertyModel.findById(id);
        if (!property) {
            return res.status(404).json({ message: "Property not found." });
        }

        const uploads = await Promise.all(req.files.map(file => uploadPropertyImage(file, id)));
        const fileUrls = uploads.map(result => result.secure_url);
        const updatedProperty = await propertyModel.findByIdAndUpdate(
            id,
            { $set: { propertyImages: fileUrls, currentStep: 3 } },
            { new: true, runValidators: true }
        );

        if (!updatedProperty) {
            return res.status(404).json({ message: "Property not found." });
        }
        return res.status(200).json({
            message: "Property Images Saved Successfully",
            data: updatedProperty
        });

    } catch (err) {
        errorResponse(err, res);
    }
};



//create from Step 4 financialDetails
const saveStepFour = async (req, res) => {
    try {
        const { id } = req.params;
        const financialDetails = req.body;
        const financialDetailsPayload = await propertyModel.findByIdAndUpdate(
            id,
            { $set: { financialDetails, currentStep: 4 } },
            { new: true }
        );
        return res.status(200).json({ message: "Finacial Details Saved", data: financialDetailsPayload });

    } catch (err) {
        errorResponse(err, res)
    }
}


//create from Step 5 documentsDetails
const saveStepFive = async (req, res) => {
    try {
        const { id } = req.params;

        if (!req.files || Object.keys(req.files).length === 0) {
            return res.status(400).json({ message: "No documents were uploaded." });
        }

        const property = await propertyModel.findById(id);
        if (!property) {
            return res.status(404).json({ message: "Property profile not found." });
        }

        const documentsDetails = {};
        const uploads = Object.entries(req.files).flatMap(([fieldname, files]) =>
            files && files.length > 0
                ? [uploadPropertyDocument(files[0], id, fieldname).then(result => [fieldname, result.secure_url])]
                : []
        );
        for (const [fieldname, secureUrl] of await Promise.all(uploads)) {
            documentsDetails[fieldname] = secureUrl;
        }

        const updatedData = await propertyModel.findByIdAndUpdate(
            id,
            { $set: { documentsDetails, currentStep: 5, isCompleted: true } },
            { new: true, runValidators: true }
        );

        if (!updatedData) {
            return res.status(404).json({ message: "Property profile not found." });
        }

        return res.status(200).json({
            message: "Documents Details Saved Successfully",
            data: updatedData
        });

    } catch (err) {
        errorResponse(err, res);
    }
};



const escapeRegex = (string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};


// fetchFaced Property Details for Draft
const fetchFacedDetails = async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 10));
        const searchInput = (req.query.search || "").trim().toLowerCase();
        const userId = req.query.userId;
        const propertyType = req.query.propertyType;
        const propertyFor = req.query.propertyFor;
        const skip = (page - 1) * limit;

        const filter = { status: 'Approved' };

        if (userId) {
            filter.userId = userId;
        }

        if (propertyType) {
            filter.propertyType = propertyType
        }
        if (propertyFor) {
            filter.propertyFor = propertyFor
        }
        // Tokenized multi-word search filter (converted to small letters / lowercase)
        if (searchInput) {
            const tokens = searchInput.split(/[\s,]+/).filter(t => t.length > 0);

            if (tokens.length > 0) {
                filter.$and = tokens.map(token => {
                    const tokenRegex = {
                        $regex: escapeRegex(token.toLowerCase()),
                        $options: "i"
                    };
                    return {
                        $or: [
                            { propertyCode: tokenRegex },
                            { propertyType: tokenRegex },
                            { propertyFor: tokenRegex },
                            { "location.address": tokenRegex },
                            { role: tokenRegex }
                        ]
                    };
                });
            }
        }

        // Execute data fetch and count query concurrently for optimal performance
        const [rawData, total] = await Promise.all([
            propertyModel
                .find(filter)
                .select('propertyCode host role propertyFor propertyType location propertyImages financialDetails propertyDetails documentsDetails status isCompleted currentStep createdAt')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            propertyModel.countDocuments(filter)
        ]);

        const data = rawData.map(item => {
            let currentStep = item.currentStep || 1;
            let isCompleted = item.isCompleted || false;

            if (item.documentsDetails && Object.keys(item.documentsDetails).length > 0) {
                currentStep = 5;
                isCompleted = true;
            } else if (item.financialDetails && item.financialDetails.price) {
                currentStep = 4;
            } else if (item.propertyImages && item.propertyImages.length > 0) {
                currentStep = 3;
            } else if (item.propertyDetails && (item.propertyDetails.facing || item.propertyDetails.bhk)) {
                currentStep = 2;
            }

            return {
                ...item,
                currentStep,
                isCompleted
            };
        });

        return res.status(200).json({
            data,
            pagination: {
                page,
                limit,
                total,
                hasMore: skip + data.length < total
            }
        });

    } catch (err) {
        errorResponse(err, res);
    }
};

const getUserProperties = async (req, res) => {
    try {
        const { userId } = req.params;
        if (!userId) {
            return res.status(400).json({ message: "UserId is required" });
        }

        const rawData = await propertyModel.find({ userId })
            .select('propertyCode host role propertyFor propertyType location propertyImages financialDetails propertyDetails documentsDetails status isCompleted currentStep createdAt')
            .sort({ createdAt: -1 })
            .lean();

        const data = rawData.map(item => {
            let currentStep = item.currentStep || 1;
            let isCompleted = item.isCompleted || false;

            if (item.documentsDetails && Object.keys(item.documentsDetails).length > 0) {
                currentStep = 5;
                isCompleted = true;
            } else if (item.financialDetails && item.financialDetails.price) {
                currentStep = 4;
            } else if (item.propertyImages && item.propertyImages.length > 0) {
                currentStep = 3;
            } else if (item.propertyDetails && (item.propertyDetails.facing || item.propertyDetails.bhk)) {
                currentStep = 2;
            }

            return {
                ...item,
                currentStep,
                isCompleted
            };
        });

        return res.status(200).json({
            message: "User properties fetched successfully",
            data,
            total: data.length
        });
    } catch (err) {
        errorResponse(err, res);
    }
};

const fetchPropertyById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid Property ID"
            });
        }
        const data = await propertyModel.findById(id).lean();

        if (!data) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        if (!data.stats) {
            data.stats = { views: 0, shares: 0, favourites: 0, enquiries: 0, calls: 0 };
        }

        let currentStep = data.currentStep || 1;
        let isCompleted = data.isCompleted || false;

        if (data.documentsDetails && Object.keys(data.documentsDetails).length > 0) {
            currentStep = 5;
            isCompleted = true;
        } else if (data.financialDetails && data.financialDetails.price) {
            currentStep = 4;
        } else if (data.propertyImages && data.propertyImages.length > 0) {
            currentStep = 3;
        } else if (data.propertyDetails && (data.propertyDetails.facing || data.propertyDetails.bhk)) {
            currentStep = 2;
        }

        return res.status(200).json({
            ...data,
            currentStep,
            isCompleted
        });
    } catch (err) {
        errorResponse(err, res);
    }
};


const downLoadFile = async (req, res) => {
    try {
        const { id, fileName } = req.query;
        console.log("fileName ==> ", fileName);
        console.log("id ==> ", id);
        const parrentPath = process.env.BASEURL;
        console.log("parrentPath ==> ", parrentPath);

    } catch (err) {

    }
}

// --------------------------------------Dharakar Website API -----------------------------
// complete and incomplete property details
const fetchFacedDetailsWeb = async (req, res) => {
    try {
        const isCompleted = req.params.isCompleted === 'true'; // Convert string to boolean
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 10));
        const searchInput = (req.query.search || "").trim().toLowerCase();
        const userId = req.query.userId;
        const skip = (page - 1) * limit;

        const filter = { isCompleted: isCompleted };

        if (userId) {
            filter.userId = userId;
        }

        // Tokenized multi-word search filter (converted to small letters / lowercase)
        if (searchInput) {
            const tokens = searchInput.split(/[\s,]+/).filter(t => t.length > 0);

            if (tokens.length > 0) {
                filter.$and = tokens.map(token => {
                    const tokenRegex = {
                        $regex: escapeRegex(token.toLowerCase()),
                        $options: "i"
                    };
                    return {
                        $or: [
                            { propertyCode: tokenRegex },
                            { propertyType: tokenRegex },
                            { propertyFor: tokenRegex },
                            { "location.address": tokenRegex },
                            { role: tokenRegex }
                        ]
                    };
                });
            }
        }

        // Execute data fetch and count query concurrently for optimal performance
        const [rawData, total] = await Promise.all([
            propertyModel
                .find(filter)
                .select('propertyCode host role propertyFor propertyType location propertyImages financialDetails propertyDetails documentsDetails status isCompleted currentStep createdAt')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            propertyModel.countDocuments(filter)
        ]);

        const data = rawData.map(item => {
            let currentStep = item.currentStep || 1;
            let isCompleted = item.isCompleted || false;

            if (item.documentsDetails && Object.keys(item.documentsDetails).length > 0) {
                currentStep = 5;
                isCompleted = true;
            } else if (item.financialDetails && item.financialDetails.price) {
                currentStep = 4;
            } else if (item.propertyImages && item.propertyImages.length > 0) {
                currentStep = 3;
            } else if (item.propertyDetails && (item.propertyDetails.facing || item.propertyDetails.bhk)) {
                currentStep = 2;
            }

            return {
                ...item,
                currentStep,
                isCompleted
            };
        });

        return res.status(200).json({
            data,
            pagination: {
                page,
                limit,
                total,
                hasMore: skip + data.length < total
            }
        });

    } catch (err) {
        errorResponse(err, res);
    }
};

const updatePropertyStatus = async (req, res) => {
    try {
        const { _id, status } = req.body;
        const property = await propertyModel.findById(_id);
        if (!property) {
            return res.status(404).json({ message: 'Property not found' });
        }

        property.status = status;
        await property.save();
        await sendCampaign(_id, status, "Good");

        return res.status(200).json({ message: 'Property status updated successfully' });
    } catch (err) {
        errorResponse(err, res);
    }
};


const sendCampaign = async (id, status, rejectedReason) => {
    try {
        const property = await propertyModel.findById(id);
        const hostMobile = property.host.mobile;
        const usersFCM = await userModel.find().select("fcm mobile -_id");
        // const tokens = usersFCM.map(user => user.fcm).filter(Boolean );
        const tokens = usersFCM.filter(user => user.mobile !== hostMobile && user.fcm).map(user => user.fcm);
        const hostFCM = usersFCM.filter(user => user.mobile === hostMobile);
        if (status == 'Rejected') {
            const hostdata = {
                title: `Your Property was ${status}`,
                body: `Your recent property listing has been ${status}!`,
                navLink: `/home/viewProperty/${property._id.toString()}`,
                timestamp: `${new Date()}`,
                category: 'system'
            }
            await notificationController.sendNotification(hostFCM[0], hostdata.title, hostdata.body, hostdata);
            return;
        }
        const hostdata = {
            title: `Your Property was ${status}`,
            body: `Your recent property listing has been verified and is now live for buyers,Check it out now!`,
            navLink: `/home/viewProperty/${property._id.toString()}`,
            timestamp: `${new Date()}`,
            category: 'system'
        }
        await notificationController.sendNotification(hostFCM[0].fcm, hostdata.title, hostdata.body, hostdata);
        const data = {
            title: "New Property Available",
            body: `A new ${property.propertyType} for ${property.propertyFor} has been added at ${property.location.address}. Check it out now!`,
            navLink: `/home/viewProperty/${property._id.toString()}`,
            category: 'property',
            timestamp: `${new Date()}`,
        }
        await notificationController.sendNotificationToMany(tokens, data.title, data.body, data)

    } catch (err) {

    }
}
module.exports = {
    // create From
    saveStepOne,
    saveStepTwo,
    saveStepThree,
    saveStepFour,
    saveStepFive,
    updatePropertyStatus,

    fetchFacedDetails,
    getUserProperties,
    fetchPropertyById,
    downLoadFile,

    // Website API
    fetchFacedDetailsWeb,
    updatePropertyStatus
}