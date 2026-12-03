const express = require('express');
const controller = require('../controllers/readings.controller');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const asyncHandler = require('../utils/async-handler');
const schemas = require('../validators/schemas');

const router = express.Router();

router.use(authenticate);
router.get('/', validate({ query: schemas.readingsQuery }), asyncHandler(controller.list));
router.post(
  '/',
  authorize('brigadista', 'admin'),
  validate({ body: schemas.readingCreate }),
  asyncHandler(controller.create)
);

module.exports = router;
