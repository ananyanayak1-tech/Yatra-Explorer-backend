const express = require('express');
const router = express.Router();
const { getAudio } = require('../controllers/ttsController');

// Support both GET for native <audio src="..."> streaming and POST for larger bodies
router.get('/', getAudio);
router.post('/', getAudio);

module.exports = router;
