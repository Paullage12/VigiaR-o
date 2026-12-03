const repository = require('../repositories/reports.repository');
const AppError = require('../utils/app-error');
const { allowedPreviousState: getAllowedPreviousState } = require('./report-state-rules');

async function findVisibleReport(id, user) {
  const report = await repository.findById(id);
  if (!report) throw new AppError('Reporte no encontrado', 404);
  if (user.rol === 'vecino' && report.vecino_id !== user.id) {
    throw new AppError('Reporte no encontrado', 404);
  }
  return report;
}

async function changeState(id, input, brigadistaId) {
  const allowedPreviousState = getAllowedPreviousState(input.estado);

  if (!allowedPreviousState) {
    throw new AppError('Solo se permite pendiente → en_atencion → atendido', 422);
  }
  const result = await repository.updateStateWithAttention(
    {
      reportId: id,
      state: input.estado,
      brigadistaId,
      action: input.accion
    },
    allowedPreviousState
  );
  if (result.notFound) throw new AppError('Reporte no encontrado', 404);
  if (result.conflict) {
    throw new AppError(
      `No se puede cambiar de ${result.currentState} a ${input.estado}`,
      422
    );
  }
  return result.report;
}

module.exports = {
  list: (filters, user) => repository.list(
    filters,
    user.rol === 'vecino' ? user.id : undefined
  ),
  create: (input, userId) => repository.create({ ...input, vecino_id: userId }),
  getById: (id, user) => findVisibleReport(id, user),
  changeState,
  attentions: async (id, user) => {
    await findVisibleReport(id, user);
    return repository.listAttentions(id);
  },
  summaryBySector: () => repository.summaryBySector(),
  countsByState: () => repository.countsByState(),
  countsByType: () => repository.countsByType(),
  countsByTypeAndState: () => repository.countsByTypeAndState(),
  countAttendedToday: () => repository.countAttendedToday(),
  averageFirstAttentionByType: () => repository.averageFirstAttentionByType()
};
