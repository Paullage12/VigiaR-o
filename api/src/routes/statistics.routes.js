const express = require('express');
const controller = require('../controllers/statistics.controller');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const asyncHandler = require('../utils/async-handler');

const router = express.Router();

router.get('/', authenticate, authorize('admin'), asyncHandler(controller.dashboard));

module.exports = router;
