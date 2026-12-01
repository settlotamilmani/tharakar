const userController =  require('../controllers/user.controller');
const router = require('express').Router();



router.post('/sendOTP',userController.onSendOTP);
router.post('/verifyOTP',userController.verifyOTP);
router.post('/registerUser',userController.registerUser);
router.post('/saveFCM/:mobile',userController.saveFCM);

router.get('/userPropertyDetails',userController.userPropertyDetails);

module.exports = router;
