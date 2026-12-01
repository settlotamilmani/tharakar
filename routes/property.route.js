const propertyController = require('../controllers/property.controller');
const propertyimageMulter = require('../middleware/propertyImage.multer');
const documentsMulter = require('../middleware/documents.multer');
const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');

const documentsFields = [
    { name: 'motherDocument', maxCount: 1 },
    { name: 'saleDeed', maxCount: 1 },
    { name: 'encumbranceCertificate', maxCount: 1 },
    { name: 'tslr', maxCount: 1 },
    { name: 'patta', maxCount: 1 },
    { name: 'layoutMap', maxCount: 1 }
];

router.post('/saveStepOne', propertyController.saveStepOne);
router.post('/saveStepTwo/:id', propertyController.saveStepTwo);
router.post('/saveStepThree/:id', propertyimageMulter.array('images', 5), propertyController.saveStepThree);
router.post('/saveStepFour/:id', propertyController.saveStepFour);
router.post('/saveStepFive/:id',documentsMulter.fields(documentsFields), propertyController.saveStepFive);



router.get('/fetchFacedDetails/', propertyController.fetchFacedDetails);
router.get('/userProperties/:userId', propertyController.getUserProperties);
router.get('/fetchPropertybyId/:id', propertyController.fetchPropertyById);
router.get('/downLoadFile', propertyController.downLoadFile);

//---------------------------------------Dharakar Website API -----------------------------
router.use(authMiddleware);

router.get('/fetchFacedDetailsWeb/:isCompleted', propertyController.fetchFacedDetailsWeb);
router.put('/updatePropertyStatus/', propertyController.updatePropertyStatus);

module.exports = router;