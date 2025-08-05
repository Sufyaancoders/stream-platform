const express = require('express');
const dotenv = require('dotenv');
dotenv.config();
const { protectRoute } = require('../middleware/auth');
const { getStreamToken } = require('../controller/chatController');
const router = express.Router();


router.get("/token", protectRoute, getStreamToken);
module.exports = router;