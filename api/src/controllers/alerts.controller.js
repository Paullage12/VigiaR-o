const service = require('../services/alerts.service');

module.exports = {
  list: async (req, res) => {
    res.json({
      data: await service.list(req.validated.query.activa === 'true')
    });
  }
};
