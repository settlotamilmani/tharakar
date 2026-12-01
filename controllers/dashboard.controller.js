const userModel = require('../models/user.model');
const propertyModel = require('../models/property.model');
const propertyAnalyticsModel = require('../models/propertyAnalytics.model');

const propertymetricsbyStatus = async (status) => {
    try {
        const result = await propertyModel.countDocuments({ status });
        return result;
    } catch (err) {
        console.log("err ==> ", err);

    }
}

const todayPropertyCount = async () => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return await propertyModel.countDocuments({
            createdAt: {
                $gte: today,
                $lt: tomorrow
            }
        });
    } catch (err) {
        console.log("todayPropertyCount ==> ", err);
        return 0;
    }
};

const currentMonthPropertyCount = async () => {
    try {
        const today = new Date();
        const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const firstDayOfNextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
        return await propertyModel.countDocuments({
            createdAt: {
                $gte: firstDayOfMonth,
                $lt: firstDayOfNextMonth
            }
        });
    } catch (err) {
        console.log("currentMonthPropertyCount ==> ", err);
        return 0;
    }
};
const dashboardMetric = async (req, res) => {
    try {
        const [
            totalProperty,
            pendingProperty,
            approvedProperty,
            rejectedProperty,
            completedProperty,
            incompleteProperty,
            todayProperty,
            currentMonthProperty,
            stepOneCount,
            stepTwoCount,
            stepThreeCount,
            stepFourCount,
            stepFiveCount,
            totalUsers

        ] = await Promise.all([
            propertyModel.countDocuments(),
            propertymetricsbyStatus('Pending'),
            propertymetricsbyStatus('Approved'),
            propertymetricsbyStatus('Rejected'),
            propertyModel.countDocuments({ isCompleted: true }),
            propertyModel.countDocuments({ isCompleted: false }),
            todayPropertyCount(),
            currentMonthPropertyCount(),
            propertyModel.countDocuments({ currentStep: 1, isCompleted: false }),
            propertyModel.countDocuments({ currentStep: 2, isCompleted: false }),
            propertyModel.countDocuments({ currentStep: 3, isCompleted: false }),
            propertyModel.countDocuments({ currentStep: 4, isCompleted: false }),
            propertyModel.countDocuments({ currentStep: 5, isCompleted: false }),
            userModel.countDocuments()
        ]);
        const metrics = {
            totalProperty,
            pendingProperty,
            approvedProperty,
            rejectedProperty,
            completedProperty,
            incompleteProperty,
            todayProperty,
            currentMonthProperty,
            stepOneCount,
            stepTwoCount,
            stepThreeCount,
            stepFourCount,
            stepFiveCount,
            totalUsers
        }
        return res.status(201).json(metrics)
    } catch (err) {
        return res.status(500).json({ message: "Internal Server Error" })
    }
}


const propertyTypeCount = async (propertyType, filter = {}) => {
    try {
        return await propertyModel.countDocuments({ ...filter, propertyType });
    } catch (err) {
        console.log(err);
        return 0;
    }
};

 
const barGraph = async (req, res) => {
    try {
        const { fromDate, toDate, role, propertyFor, status } = req.query;

        let filter = {}; 
        if (fromDate || toDate) {
            filter.createdAt = {};

            if (fromDate) {
                filter.createdAt.$gte = new Date(fromDate);
            }

            if (toDate) {
                filter.createdAt.$lte = new Date(
                    new Date(toDate).setHours(23, 59, 59, 999)
                );
            }
        }

        if (status) {
            filter.status = {
                $in: Array.isArray(status)
                    ? status
                    : status.split(","),
            };
        }

        if (role) {
            filter.role = {
                $in: Array.isArray(role)
                    ? role
                    : role.split(","),
            };
        }

        if (propertyFor) {
            filter.propertyFor = {
                $in: Array.isArray(propertyFor)
                    ? propertyFor
                    : propertyFor.split(","),
            };
        }

        const [
            IndependentHouses,
            appartements,
            villa,
            farmhouses,
            cbuilding,
            warehouses,
            plots,
            agrilands,
        ] = await Promise.all([
            propertyTypeCount("Independent House", filter),
            propertyTypeCount("Residential Apartment", filter),
            propertyTypeCount("Villa", filter),
            propertyTypeCount("Farm House", filter),
            propertyTypeCount("Commercial Building", filter),
            propertyTypeCount("Industrial / Warehouse", filter),
            propertyTypeCount("Plot", filter),
            propertyTypeCount("Agricultural Land", filter),
        ]);

        return res.status(200).json([
            IndependentHouses,
            appartements,
            villa,
            farmhouses,
            cbuilding,
            warehouses,
            plots,
            agrilands,
        ]);
    } catch (err) {
        console.log(err);
        return res.status(500).json({
            message: "Internal Server Error",
        });
    }
};

module.exports = { dashboardMetric, barGraph }
