function allowedPreviousState(nextState) {
  return {
    en_atencion: 'pendiente',
    atendido: 'en_atencion'
  }[nextState] || null;
}

module.exports = { allowedPreviousState };
