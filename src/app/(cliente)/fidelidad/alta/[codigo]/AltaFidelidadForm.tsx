'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import '../../../mi-fidelidad/fidelidad.css';
import { guardarCredencial, leerCredencial, limpiarTelefono, TELEFONO_REGEX } from '@/lib/credencial';

type Errores = { nombre?: string; telefono?: string; email?: string };

export default function AltaFidelidadForm({ codigo }: { codigo: string }) {
    const router = useRouter();
    const [nombre, setNombre] = useState('');
    const [telefono, setTelefono] = useState('');
    const [email, setEmail] = useState('');
    const [errores, setErrores] = useState<Errores>({});
    const [errorGuardar, setErrorGuardar] = useState('');
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        if (leerCredencial()) router.replace('/mi-fidelidad');
    }, [router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const tel = limpiarTelefono(telefono);
        const nuevos: Errores = {};
        if (nombre.trim().length < 3) nuevos.nombre = 'El nombre debe tener al menos 3 caracteres';
        if (!TELEFONO_REGEX.test(tel)) nuevos.telefono = 'Número de celular inválido (10-15 dígitos)';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nuevos.email = 'Ingresá un correo válido';
        setErrores(nuevos);
        if (Object.keys(nuevos).length) return;

        setEnviando(true);
        setErrorGuardar('');
        try {
            const res = await fetch('/api/credencial/alta', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ codigo, nombre: nombre.trim(), telefono: tel, email: email.trim() }),
            });
            if (!res.ok) throw new Error();
            const { creada } = await res.json();
            if (!guardarCredencial({ nombre: nombre.trim(), telefono: tel, email: email.trim(), creada })) {
                setErrorGuardar('No pudimos guardar tu tarjeta en este navegador. Probá fuera del modo privado.');
                return;
            }
            router.push('/mi-fidelidad');
        } catch {
            setErrorGuardar('No pudimos activar tu tarjeta. Revisá tu conexión e intentá de nuevo.');
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className="fid-root fid-leather fid-form">
            <div className="fid-pole" aria-hidden="true" />
            <div className="p-4 sm:p-6">
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                    <Label htmlFor="nombre">Nombre completo</Label>
                    <Input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Juan Pérez"
                        className="mt-1.5" autoComplete="name" required aria-invalid={!!errores.nombre}
                        aria-describedby={errores.nombre ? 'nombre-error' : undefined} />
                    {errores.nombre && <p id="nombre-error" role="alert" className="text-sm text-destructive mt-1">{errores.nombre}</p>}
                </div>
                <div>
                    <Label htmlFor="telefono">Teléfono/WhatsApp</Label>
                    <Input id="telefono" type="tel" inputMode="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)}
                        placeholder="3865123456" className="mt-1.5" autoComplete="tel" required aria-invalid={!!errores.telefono}
                        aria-describedby={errores.telefono ? 'telefono-error' : undefined} />
                    {errores.telefono && <p id="telefono-error" role="alert" className="text-sm text-destructive mt-1">{errores.telefono}</p>}
                </div>
                <div>
                    <Label htmlFor="email">Correo</Label>
                    <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                        placeholder="juan@correo.com" className="mt-1.5" autoComplete="email" required aria-invalid={!!errores.email}
                        aria-describedby={errores.email ? 'email-error' : undefined} />
                    {errores.email && <p id="email-error" role="alert" className="text-sm text-destructive mt-1">{errores.email}</p>}
                </div>
                {errorGuardar && <p role="alert" className="text-sm text-destructive">{errorGuardar}</p>}
                <Button type="submit" className="w-full" disabled={enviando}>Activar mi tarjeta</Button>
            </form>
            </div>
        </div>
    );
}
