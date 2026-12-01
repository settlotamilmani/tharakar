const userModel = require('../models/user.model');
const propertyModel = require('../models/property.model');

const onSendOTP = async (req, res) => {
    try {
        const { mobile } = req.body;
        const payload = {
            mobile: mobile.replace(/\s+/g, ""),
            isVerified: false
        }
        const availableUser = await userModel.findOne({ mobile: mobile.replace(/\s+/g, ""), });
        if (!availableUser) {
            const newUser = new userModel(payload);
            await newUser.save();
        }
        res.status(200).send({ message: `OTP sent successfully to ${mobile}` })
    } catch (err) {
        console.log("err ==> ", err);
        return res.status(500).json({ message: "Internal Server Error" })
    }
}
const verifyOTP = async (req, res) => {
    try {
        const OTP = 5050;
        const { otp, mobile } = req.body;

        if (Number(otp) !== OTP) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }
        const updatedData = await userModel.findOneAndUpdate(
            { mobile: mobile.replace(/\s+/g, "") },
            { $set: { isVerified: true } },
            { new: true }
        );

        return res.status(200).json({
            success: true,
            message: "Mobile number verified successfully!",
            updatedData
        });


    } catch (err) {
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

const registerUser = async (req, res) => {
    try {
        const { mobile, name } = req.body;
        const availableUser = await userModel.findOne({ mobile: mobile.replace(/\s+/g, ""), }).select('-fcm');
        if (availableUser) {
            return res.status(200).json({
                success: true,
                message: "Account is already verified!",
                user: availableUser
            });
        }
        const payload = {
            ...req.body,
            isVerified: true
        }

        const newUser = new userModel(payload);
        await newUser.save();
        res.status(200).send({ message: `Account created Successfully`, user: newUser })

    } catch (err) {
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
}

const saveFCM = async (req, res) => {
    try {
        const { mobile } = req.params;
        const { fcm } = req.body;
        if (!mobile) {
            return res.status(400).json({
                success: false,
                message: "Mobile number is required",
            });
        }
        if (!fcm) {
            return res.status(400).json({
                success: false,
                message: "FCM token is required",
            });
        }
        const user = await userModel.findOneAndUpdate(
            { mobile },
            { $set: { fcm } },
            { new: true }
        );
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }
        return res.status(200).json({
            success: true,
            message: "FCM token updated successfully",
        });
    } catch (err) {
        return res.status(500).json({
            message: "Internal server error",
            error: err.message,
        });
    }
};


const userPropertyDetails = async (req, res) => {
    try {
        const users = await userModel.find().select("-__v -fcm");
        const data = await Promise.all(
            users.map(async (user) => {
                const postedProperty = await propertyModel.countDocuments({ "host.mobile": user.mobile });
                const propertyData = await propertyModel.find({ "host.mobile": user.mobile }).select('propertyCode')
                return {
                    userName: user.name,
                    userMobile: user.mobile,
                    postedProperty,
                    propertyData
                };
            })
        );

        return res.status(200).json(data);

    } catch (err) {
        console.log(err);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};


module.exports = {
    onSendOTP, verifyOTP, registerUser, saveFCM, userPropertyDetails
}