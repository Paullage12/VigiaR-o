const service = require('../services/auth.service');

module.exports = {
  register: async (req, res) => {
    const user = await service.register(req.validated.body);
    res.status(201).json({ data: { usuario: user } });
  },
  login: async (req, res) => {
    res.json({ data: await service.login(req.validated.body) });
  },
  profile: (req, res) => {
    res.json({ data: { usuario: req.user } });
  }
};
