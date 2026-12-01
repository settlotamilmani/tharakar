const PropertyAnalyticsControler = require('../controllers/propertyAnalytics.controller');
const router = require('express').Router();

router.post('/view', PropertyAnalyticsControler.onView);
router.post('/toggleFavourite', PropertyAnalyticsControler.toggleFavourite);
router.post('/onShare', PropertyAnalyticsControler.onShare);
router.get('/userLikedProperty/:propertyId/:userId', PropertyAnalyticsControler.userLikedProperty);

module.exports = router;