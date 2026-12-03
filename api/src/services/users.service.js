const repository = require('../repositories/users.repository');
const AppError = require('../utils/app-error');

module.exports = {
  list: (filters) => repository.list(filters),
  update: async (id, changes, actorId) => {
    if (id === actorId && (changes.activo === false || changes.rol)) {
      throw new AppError('No puedes desactivar ni cambiar el rol de tu propia cuenta', 400);
    }
    if (!(await repository.findPublicById(id))) {
      throw new AppError('Usuario no encontrado', 404);
    }
    return repository.update(id, changes);
  }
};
