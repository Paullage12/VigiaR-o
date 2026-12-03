const express = require('express');
const controller = require('../controllers/auth.controller');
const authenticate = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const asyncHandler = require('../utils/async-handler');
const schemas = require('../validators/schemas');

const router = express.Router();

router.post('/registro', validate({ body: schemas.authRegister }), asyncHandler(controller.register));
router.post('/login', validate({ body: schemas.authLogin }), asyncHandler(controller.login));
router.get('/perfil', authenticate, asyncHandler(controller.profile));

module.exports = router;
