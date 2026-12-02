import { NextRequest, NextResponse } from 'next/server';
import { pushAdmin } from '@/lib/firebase-admin';
import { leerCredencial } from '@/lib/credencial-server';
import { claveTelefono } from '@/lib/credencial-progreso';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const clave = claveTelefono(request.nextUrl.searchParams.get('telefono'));
    if (!clave) {
      return NextResponse.json({ error: 'Teléfono inválido' }, { status: 400 });
    }
    const { db } = pushAdmin();
    const [alta, config] = await Promise.all([db.collection('fidelidad').doc(clave).get(), leerCredencial()]);
    const headers = { 'Cache-Control': 'no-store' };
    const creada = alta.data()?.creada;
    if (!creada) {
      return NextResponse.json({ registrada: false, completados: 0, ...config }, { headers });
    }
    const citas = await db.collection('citas').where('credencialTelefono', '==', clave).where('estado', '==', 'completado').get();
    const completados = citas.docs.filter((d) => {
      const t = d.data().createdAt;
      return t && t.toMillis() >= creada.toMillis();
    }).length;
    return NextResponse.json(
      { registrada: true, creada: creada.toDate().toISOString(), completados, ...config },
      { headers }
    );
  } catch (error) {
    console.error('Error al obtener progreso:', error);
    return NextResponse.json({ error: 'Error al obtener progreso' }, { status: 500 });
  }
}
