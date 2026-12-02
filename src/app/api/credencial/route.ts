import { NextRequest, NextResponse } from 'next/server';
import { pushAdmin } from '@/lib/firebase-admin';
import { leerCredencial } from '@/lib/credencial-server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json(await leerCredencial(), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Error al obtener credencial:', error);
    return NextResponse.json({ error: 'Error al obtener credencial' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const beneficio = typeof body?.beneficio === 'string' ? body.beneficio.trim() : null;
    const beneficioIntermedio = body?.beneficioIntermedio === undefined ? '' : typeof body.beneficioIntermedio === 'string' ? body.beneficioIntermedio.trim() : null;
    const { cortesRequeridos, premioIntermedio, activa } = body ?? {};
    if (
      beneficio === null || beneficioIntermedio === null || beneficioIntermedio.length > 200 || beneficio.length > 200 ||
      !Number.isInteger(cortesRequeridos) || cortesRequeridos < 1 || cortesRequeridos > 50 ||
      !Number.isInteger(premioIntermedio) || premioIntermedio < 0 || premioIntermedio >= cortesRequeridos ||
      typeof activa !== 'boolean'
    ) {
      return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 });
    }
    const saved = { beneficio, cortesRequeridos, premioIntermedio, beneficioIntermedio, activa };
    await pushAdmin().db.collection('configuracion').doc('credencial').set(saved);
    return NextResponse.json(saved);
  } catch (error) {
    console.error('Error al guardar credencial:', error);
    return NextResponse.json({ error: 'Error al guardar credencial' }, { status: 500 });
  }
}
