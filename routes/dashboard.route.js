const dashboardController = require('../controllers/dashboard.controller');
const router = require('express').Router();

router.get('/fetchmetrics', dashboardController.dashboardMetric); 
router.get('/barGraph', dashboardController.barGraph); 

module.exports = router;