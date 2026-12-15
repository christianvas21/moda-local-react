// Caja de aviso: informativo (AVISO-PAGO, AVISO-ENVÍO), alerta, éxito o error.
// Los avisos de éxito se anuncian con role="status"; los de alerta y error con role="alert".
// Los informativos son texto permanente y no se anuncian (anunciar = false por defecto).

const ESTILOS = {
  info: 'border-acento/20 bg-acento-suave text-tinta',
  alerta: 'border-alerta/30 bg-alerta-fondo text-alerta',
  exito: 'border-exito/30 bg-exito-fondo text-exito',
  error: 'border-error/30 bg-error-fondo text-error',
}

const ROL_POR_TIPO = {
  info: undefined,
  alerta: 'alert',
  exito: 'status',
  error: 'alert',
}

export default function Aviso({ tipo = 'info', anunciar = tipo !== 'info', className = '', children }) {
  return (
    <div
      role={anunciar ? ROL_POR_TIPO[tipo] ?? 'status' : undefined}
      className={`rounded-control border px-4 py-3 text-sm leading-relaxed ${ESTILOS[tipo] ?? ESTILOS.info} ${className}`}
    >
      {children}
    </div>
  )
}
