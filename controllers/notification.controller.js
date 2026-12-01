const firebaseAdmin = require('../firebase');
const propertyModel = require('../models/property.model');
const userModel = require('../models/user.model');
const { getMessaging } = require("firebase-admin/messaging");

const sendNotification = async (fcmToken, title, body, data) => {

    if (!fcmToken) {
        return {
            success: false,
            message: "FCM token is missing"
        };
    }

    const message = {
        token: fcmToken,
        notification: {
            title,
            body,
        },
        data,
        android: {
            priority: "high",
            ttl: 24 * 60 * 60 * 1000,
            notification: {
                channelId: "default",
                sound: "default",
            },
        },
        apns: {
            payload: {
                aps: {
                    sound: "default",
                },
            },
        },
        webpush: {
            notification: {
                // icon: "https://andromeda.kryosis.in/assets/icons/icon.png",
            },
        },
    };

    try {
        const response = await getMessaging().send(message);

        console.log("Notification sent:", response);

        return {
            success: true,
            response,
        };

    } catch (error) {

        console.error("FCM Error:", error.code);

        switch (error.code) {

            case "messaging/registration-token-not-registered":

                console.log("Removing invalid FCM token...");

                await userModel.updateOne(
                    { fcmToken },
                    {
                        $unset: {
                            fcmToken: ""
                        }
                    }
                );

                return {
                    success: false,
                    message: "Invalid token removed"
                };

            case "messaging/invalid-registration-token":
                return {
                    success: false,
                    message: "Invalid registration token"
                };

            case "messaging/quota-exceeded":
                return {
                    success: false,
                    message: "Firebase quota exceeded"
                };

            case "messaging/server-unavailable":
                return {
                    success: false,
                    message: "Firebase server unavailable"
                };

            default:
                throw error;
        }
    }
};


const sendNotificationToMany = async (fcmTokens, title, body, data = {}) => {

    if (!Array.isArray(fcmTokens) || fcmTokens.length === 0) {
        return {
            success: false,
            message: "FCM tokens are missing"
        };
    } 
    const tokens = [...new Set(fcmTokens.filter(Boolean))];

    const message = {
        tokens,
        notification: {
            title,
            body,
        },
        data,
        android: {
            priority: "high",
            ttl: 24 * 60 * 60 * 1000,
            notification: {
                channelId: "default",
                sound: "default",
            },
        },
        apns: {
            payload: {
                aps: {
                    sound: "default",
                },
            },
        },
        webpush: {
            notification: {
                // icon: "https://andromeda.kryosis.in/assets/icons/icon.png",
            },
        },
    };

    try {

        const response = await getMessaging().sendEachForMulticast(message); 
        console.log(`Success: ${response.successCount}`);
        console.log(`Failed : ${response.failureCount}`);

        // Remove invalid tokens
        const invalidTokens = [];

        response.responses.forEach((resp, index) => {

            if (!resp.success) {

                console.log(tokens[index], resp.error.code);

                if (
                    resp.error.code === "messaging/registration-token-not-registered" ||
                    resp.error.code === "messaging/invalid-registration-token"
                ) {
                    invalidTokens.push(tokens[index]);
                }
            }

        });

        if (invalidTokens.length > 0) {

            await userModel.updateMany(
                { fcm: { $in: invalidTokens } },
                { $unset: { fcm: "" } }
            );

            console.log("Invalid tokens removed:", invalidTokens.length);
        }

        return {
            success: true,
            successCount: response.successCount,
            failureCount: response.failureCount,
        };

    } catch (err) {

        console.error(err);

        return {
            success: false,
            message: err.message
        };
    }
};



module.exports = { sendNotification ,sendNotificationToMany};