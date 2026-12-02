import { NextRequest, NextResponse } from 'next/server';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { pushAdmin } from '@/lib/firebase-admin';
import { claveTelefono } from '@/lib/credencial-progreso';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!process.env.CREDENCIAL_CODIGO || body?.codigo !== process.env.CREDENCIAL_CODIGO) {
      return NextResponse.json({ error: 'No encontrado' }, { status: 404 });
    }
    const nombre = typeof body.nombre === 'string' ? body.nombre.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const clave = claveTelefono(body.telefono);
    if (
      nombre.length < 3 || nombre.length > 100 || !clave ||
      email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 });
    }
    const { db } = pushAdmin();
    const ref = db.collection('fidelidad').doc(clave);
    const creada = await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const existente = snap.exists ? snap.data()?.creada : null;
      const ts: Timestamp = existente instanceof Timestamp ? existente : Timestamp.now();
      tx.set(ref, { nombre, email, telefono: clave, creada: ts, actualizada: FieldValue.serverTimestamp() }, { merge: true });
      return ts;
    });
    return NextResponse.json({ creada: creada.toDate().toISOString() });
  } catch (error) {
    console.error('Error al activar credencial:', error);
    return NextResponse.json({ error: 'Error al activar la tarjeta' }, { status: 500 });
  }
}
