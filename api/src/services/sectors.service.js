const repository = require('../repositories/sectors.repository');
const AppError = require('../utils/app-error');

async function getById(id) {
  const sector = await repository.findById(id);
  if (!sector) throw new AppError('Sector no encontrado', 404);
  return sector;
}

module.exports = {
  list: () => repository.list(),
  getById,
  create: (input) => repository.create(input),
  update: async (id, changes) => {
    await getById(id);
    return repository.update(id, changes);
  },
  remove: async (id) => {
    await getById(id);
    await repository.remove(id);
  }
};
