const service = require('../services/readings.service');

module.exports = {
  list: async (req, res) => {
    res.json({ data: await service.list(req.validated.query) });
  },
  create: async (req, res) => {
    const reading = await service.create(req.validated.body, req.user.id);
    res.status(201).json({ data: reading });
  }
};
