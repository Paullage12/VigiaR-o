const express = require('express');
const controller = require('../controllers/sectors.controller');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const asyncHandler = require('../utils/async-handler');
const schemas = require('../validators/schemas');

const router = express.Router();

router.get('/', asyncHandler(controller.list));
router.get('/:id', validate({ params: schemas.idParam }), asyncHandler(controller.get));
router.post(
  '/',
  authenticate,
  authorize('admin'),
  validate({ body: schemas.sectorCreate }),
  asyncHandler(controller.create)
);
router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  validate({ params: schemas.idParam, body: schemas.sectorUpdate }),
  asyncHandler(controller.update)
);
router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  validate({ params: schemas.idParam }),
  asyncHandler(controller.remove)
);

module.exports = router;
