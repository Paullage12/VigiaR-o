const service = require('../services/sectors.service');

module.exports = {
  list: async (req, res) => res.json({ data: await service.list() }),
  get: async (req, res) => {
    res.json({ data: await service.getById(req.validated.params.id) });
  },
  create: async (req, res) => {
    const sector = await service.create(req.validated.body);
    res.status(201).json({ data: sector });
  },
  update: async (req, res) => {
    const sector = await service.update(req.validated.params.id, req.validated.body);
    res.json({ data: sector });
  },
  remove: async (req, res) => {
    await service.remove(req.validated.params.id);
    res.status(204).end();
  }
};
