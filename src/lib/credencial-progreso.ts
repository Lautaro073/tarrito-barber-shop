export function progresoCredencial(completados: number, cortesRequeridos: number, premioIntermedio = 0) {
  const ganado = completados > 0 && completados % cortesRequeridos === 0;
  const sellos = ganado ? cortesRequeridos : completados % cortesRequeridos;
  const premioEn = premioIntermedio > 0 && premioIntermedio < cortesRequeridos ? [premioIntermedio, cortesRequeridos] : [cortesRequeridos];
  const premioActual = premioEn.includes(sellos) ? sellos : null;
  const proximo = premioEn.find((p) => p > sellos) ?? premioEn[0] + cortesRequeridos;
  return { sellos, ganado, premioEn, premioActual, faltanParaPremio: proximo - sellos };
}

// Beneficio del premio en la posición pos: el intermedio puede tener el suyo (vacío = el principal).
export const beneficioDe = (pos: number, premioIntermedio: number, beneficio: string, beneficioIntermedio = '') =>
  premioIntermedio > 0 && pos === premioIntermedio ? beneficioIntermedio || beneficio : beneficio;

// Clave de cliente: últimos 10 dígitos ("+54 9 3865 000111" y "3865000111" son el mismo). '' si es inválido.
export const claveTelefono = (v: unknown) => {
  const d = String(v ?? '').replace(/\D/g, '');
  return d.length < 8 ? '' : d.slice(-10);
};

