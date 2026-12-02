import { pushAdmin } from '@/lib/firebase-admin';

export async function leerCredencial() {
  const snap = await pushAdmin().db.collection('configuracion').doc('credencial').get();
  const d = snap.exists ? snap.data() ?? {} : {};
  const cortesRequeridos = Number.isInteger(d.cortesRequeridos) ? (d.cortesRequeridos as number) : 10;
  const mid = d.premioIntermedio;
  const premioIntermedio =
    Number.isInteger(mid) && mid >= 0 && mid < cortesRequeridos ? (mid as number) : cortesRequeridos > 5 ? 5 : 0;
  return {
    beneficio: typeof d.beneficio === 'string' ? d.beneficio : '',
    cortesRequeridos,
    premioIntermedio,
    beneficioIntermedio: typeof d.beneficioIntermedio === 'string' ? d.beneficioIntermedio : '',
    activa: d.activa === true,
  };
}
