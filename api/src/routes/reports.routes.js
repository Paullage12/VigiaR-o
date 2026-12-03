const express = require('express');
const controller = require('../controllers/reports.controller');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const asyncHandler = require('../utils/async-handler');
const schemas = require('../validators/schemas');

const router = express.Router();

router.use(authenticate);
router.get('/', validate({ query: schemas.reportsQuery }), asyncHandler(controller.list));
router.get(
  '/:id',
  validate({ params: schemas.idParam }),
  asyncHandler(controller.get)
);
router.post(
  '/',
  authorize('vecino'),
  validate({ body: schemas.reportCreate }),
  asyncHandler(controller.create)
);
router.patch(
  '/:id/estado',
  authorize('brigadista'),
  validate({ params: schemas.idParam, body: schemas.reportState }),
  asyncHandler(controller.changeState)
);
router.get(
  '/:id/atenciones',
  validate({ params: schemas.idParam }),
  asyncHandler(controller.attentions)
);

module.exports = router;
