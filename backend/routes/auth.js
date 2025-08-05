const express = require('express');
const dotenv = require('dotenv');
dotenv.config();
const router = express.Router();
const { signup, login, Logout, onboard } = require('../controller/authController');
router.post('/signup', signup);
router.post('/logout', Logout);
router.post('/login', login);
router.post('/onboard', onboard);

module.exports = router;
