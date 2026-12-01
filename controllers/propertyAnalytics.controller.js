const mongoose = require('mongoose');
const propertyModel = require('../models/property.model');
const PropertyAnalyticsModel = require('../models/propertyAnalytics.model');


const onView = async (req, res) => {
    try {
        const { propertyId, userId, deviceId, platform } = req.body;
        if (!propertyId || !mongoose.Types.ObjectId.isValid(propertyId)) {
            return res.status(400).json({
                success: false,
                message: "Valid Property ID is required"
            });
        }

        const validUserId = (userId && mongoose.Types.ObjectId.isValid(userId)) ? userId : null;
        const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const filter = {
            propertyId,
            action: "VIEW",
            createdAt: { $gte: yesterday }
        };
        if (validUserId) {
            filter.userId = validUserId;
        } else if (deviceId) {
            filter.deviceId = deviceId;
        }

        const alreadyViewed = await PropertyAnalyticsModel.findOne(filter);
        if (alreadyViewed) {
            return res.status(200).json({
                success: true,
                message: "View already counted"
            });
        }

        await PropertyAnalyticsModel.create({
            propertyId,
            userId: validUserId,
            deviceId,
            platform,
            action: "VIEW"
        });

        await propertyModel.updateOne(
            { _id: propertyId },
            {
                $inc: {
                    "stats.views": 1
                }
            }
        );

        return res.status(200).json({
            success: true,
            message: "View counted"
        });

    } catch (err) {
        console.log(err);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};



const toggleFavourite = async (req, res) => {
    try {
        const { propertyId, userId, deviceId, platform } = req.body;
        if (!propertyId || !mongoose.Types.ObjectId.isValid(propertyId)) {
            return res.status(400).json({
                success: false,
                message: "Valid Property ID is required"
            });
        }

        const validUserId = (userId && mongoose.Types.ObjectId.isValid(userId)) ? userId : null;
        if (!validUserId) {
            return res.status(400).json({
                success: false,
                message: "Valid User ID is required for favourites"
            });
        }

        const favourite = await PropertyAnalyticsModel.findOne({
            propertyId,
            userId: validUserId,
            action: "FAVOURITE"
        });

        if (favourite) {
            await PropertyAnalyticsModel.deleteOne({ _id: favourite._id });

            await propertyModel.updateOne(
                { _id: propertyId, "stats.favourites": { $gt: 0 } },
                {
                    $inc: {
                        "stats.favourites": -1
                    }
                }
            );

            return res.json({
                success: true,
                isLiked: false,
                favourite: false,
                liked: false,
                message: "Removed from favourites"
            });
        }

        await PropertyAnalyticsModel.create({
            propertyId,
            userId: validUserId,
            deviceId,
            platform,
            action: "FAVOURITE",
        });

        await propertyModel.updateOne(
            { _id: propertyId },
            {
                $inc: {
                    "stats.favourites": 1
                }
            }
        );

        return res.json({
            success: true,
            isLiked: true,
            favourite: true,
            liked: true,
            message: "Added to favourites"
        });

    } catch (err) {
        console.log(err);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


const onShare = async (req, res) => {
    try {
        const { propertyId, userId, deviceId, platform } = req.body;
        if (!propertyId || !mongoose.Types.ObjectId.isValid(propertyId)) {
            return res.status(400).json({
                success: false,
                message: "Valid Property ID is required"
            });
        }

        const validUserId = (userId && mongoose.Types.ObjectId.isValid(userId)) ? userId : null;

        await PropertyAnalyticsModel.create({
            propertyId,
            userId: validUserId,
            deviceId,
            platform,
            action: "SHARE"
        });

        await propertyModel.updateOne(
            { _id: propertyId },
            {
                $inc: {
                    "stats.shares": 1
                }
            }
        );

        return res.status(200).json({
            success: true,
            message: "Share counted"
        });

    } catch (err) {
        console.log(err);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


const userLikedProperty = async (req, res) => {
    try {
        const { propertyId, userId } = req.params;
        if (!propertyId || !userId || !mongoose.Types.ObjectId.isValid(propertyId) || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(200).json({ isLiked: false });
        }
        const isLiked = await PropertyAnalyticsModel.findOne({ propertyId, userId, action: "FAVOURITE" });
        if (!isLiked) {
            return res.status(200).json({ isLiked: false });
        }
        return res.status(200).json({ isLiked: true });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ isLiked: false });
    }
};

module.exports = {
    onView, toggleFavourite, onShare, userLikedProperty
}