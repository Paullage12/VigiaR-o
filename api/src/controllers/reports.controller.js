const service = require('../services/reports.service');

module.exports = {
  get: async (req, res) => {
    res.json({
      data: await service.getById(req.validated.params.id, req.user)
    });
  },
  list: async (req, res) => {
    res.json({ data: await service.list(req.validated.query, req.user) });
  },
  create: async (req, res) => {
    const report = await service.create(req.validated.body, req.user.id);
    res.status(201).json({ data: report });
  },
  changeState: async (req, res) => {
    const report = await service.changeState(
      req.validated.params.id,
      req.validated.body,
      req.user.id
    );
    res.json({ data: report });
  },
  attentions: async (req, res) => {
    res.json({
      data: await service.attentions(req.validated.params.id, req.user)
    });
  }
};
