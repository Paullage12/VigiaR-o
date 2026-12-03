const express = require('express');
const controller = require('../controllers/users.controller');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const asyncHandler = require('../utils/async-handler');
const schemas = require('../validators/schemas');

const router = express.Router();

router.use(authenticate, authorize('admin'));
router.get('/', validate({ query: schemas.usersQuery }), asyncHandler(controller.list));
router.patch(
  '/:id',
  validate({ params: schemas.idParam, body: schemas.userUpdate }),
  asyncHandler(controller.update)
);

module.exports = router;
