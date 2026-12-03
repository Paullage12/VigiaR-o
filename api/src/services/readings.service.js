const repository = require('../repositories/readings.repository');
const { classifyDifference } = require('./alert-rules');

module.exports = {
  list: (filters) => repository.list(filters),
  create: (input, userId) => repository.createWithAlerts(
    { ...input, registrado_por: userId },
    classifyDifference
  )
};
