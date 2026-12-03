const service = require('../services/statistics.service');

module.exports = {
  dashboard: async (req, res) => {
    res.json({ data: await service.getDashboard() });
  }
};
