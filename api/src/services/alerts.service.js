const repository = require('../repositories/alerts.repository');

module.exports = {
  list: (active) => repository.list(active)
};
