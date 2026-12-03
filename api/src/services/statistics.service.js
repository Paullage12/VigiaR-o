const reportsService = require('./reports.service');

async function getDashboard() {
  const [
    sectores,
    porEstado,
    porTipo,
    porTipoYEstado,
    atendidosHoy,
    tiempoPromedioAtencion
  ] = await Promise.all([
    reportsService.summaryBySector(),
    reportsService.countsByState(),
    reportsService.countsByType(),
    reportsService.countsByTypeAndState(),
    reportsService.countAttendedToday(),
    reportsService.averageFirstAttentionByType()
  ]);
  return { sectores, porEstado, porTipo, porTipoYEstado, atendidosHoy, tiempoPromedioAtencion };
}

module.exports = { getDashboard };
