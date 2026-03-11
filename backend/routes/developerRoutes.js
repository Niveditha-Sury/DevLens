const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() }); // Store PDF temporarily in memory
const developerController = require('../controllers/developerController');

router.get('/', developerController.getDevelopers);
router.post('/verify-new', upload.single('resumeFile'), developerController.verifyNewDeveloper);
router.get('/:id', developerController.getDeveloperById);
router.post('/', developerController.createDeveloper);
router.delete('/:id', developerController.deleteDeveloper);

module.exports = router;
