const service = require('../services/users.service');

module.exports = {
  list: async (req, res) => {
    res.json({ data: await service.list(req.validated.query) });
  },
  update: async (req, res) => {
    const user = await service.update(
      req.validated.params.id,
      req.validated.body,
      req.user.id
    );
    res.json({ data: user });
  }
};
