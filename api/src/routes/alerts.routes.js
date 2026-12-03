const express = require('express');
const controller = require('../controllers/alerts.controller');
const validate = require('../middlewares/validate');
const asyncHandler = require('../utils/async-handler');
const schemas = require('../validators/schemas');

const router = express.Router();

router.get(
  '/',
  validate({ query: schemas.alertsQuery }),
  asyncHandler(controller.list)
);

module.exports = router;
