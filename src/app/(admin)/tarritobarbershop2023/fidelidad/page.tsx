'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Save } from 'lucide-react';
import { toast } from 'sonner';

export default function FidelidadAdmin() {
    const [beneficio, setBeneficio] = useState('');
    const [cortesRequeridos, setCortesRequeridos] = useState(10);
    const [premioIntermedio, setPremioIntermedio] = useState(0);
    const [beneficioIntermedio, setBeneficioIntermedio] = useState('');
    const [activa, setActiva] = useState(false);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [origin, setOrigin] = useState('');

    useEffect(() => {
        setOrigin(window.location.origin);
        (async () => {
            try {
                const res = await fetch('/api/credencial');
                if (!res.ok) throw new Error();
                const data = await res.json();
                setBeneficio(data.beneficio ?? '');
                setCortesRequeridos(data.cortesRequeridos ?? 10);
                setPremioIntermedio(data.premioIntermedio ?? 0);
                setBeneficioIntermedio(data.beneficioIntermedio ?? '');
                setActiva(!!data.activa);
            } catch {
                toast.error('Error al cargar la tarjeta de fidelidad');
            } finally {
                setCargando(false);
            }
        })();
    }, []);

    const guardar = async () => {
        setGuardando(true);
        try {
            const res = await fetch('/api/credencial', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ beneficio, cortesRequeridos, premioIntermedio, beneficioIntermedio, activa }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Error al guardar');
            setBeneficio(data.beneficio);
            setCortesRequeridos(data.cortesRequeridos);
            setPremioIntermedio(data.premioIntermedio);
            setBeneficioIntermedio(data.beneficioIntermedio);
            setActiva(data.activa);
            toast.success('Tarjeta de fidelidad guardada');
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Error al guardar');
        } finally {
            setGuardando(false);
        }
    };

    if (cargando) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <p className="text-muted-foreground">Cargando tarjeta de fidelidad...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold">Tarjeta de Fidelidad</h2>
                <p className="text-muted-foreground">Configurá el beneficio y cuántos cortes necesita el cliente</p>
            </div>

            <Card className="p-6 space-y-4 max-w-xl">
                <div className="flex items-center gap-2">
                    <input
                        id="activa"
                        type="checkbox"
                        className="h-4 w-4"
                        checked={activa}
                        onChange={(e) => setActiva(e.target.checked)}
                    />
                    <Label htmlFor="activa">Tarjeta activa</Label>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="beneficio">Beneficio</Label>
                    <Input
                        id="beneficio"
                        maxLength={200}
                        placeholder="Corte gratis / 50% de descuento"
                        value={beneficio}
                        onChange={(e) => setBeneficio(e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="cortes">Cortes necesarios</Label>
                    <Input
                        id="cortes"
                        type="number"
                        min={1}
                        max={50}
                        value={cortesRequeridos}
                        onChange={(e) => setCortesRequeridos(parseInt(e.target.value) || 0)}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="premio-intermedio">Premio intermedio en el corte</Label>
                    <Input
                        id="premio-intermedio"
                        type="number"
                        min={0}
                        max={Math.max(0, cortesRequeridos - 1)}
                        value={premioIntermedio}
                        onChange={(e) => setPremioIntermedio(parseInt(e.target.value) || 0)}
                    />
                    <p className="text-sm text-muted-foreground">Dejalo en 0 si no querés premio intermedio.</p>
                </div>

                {premioIntermedio > 0 && (
                    <div className="space-y-2">
                        <Label htmlFor="beneficio-intermedio">Beneficio del premio intermedio</Label>
                        <Input
                            id="beneficio-intermedio"
                            maxLength={200}
                            placeholder="Igual al beneficio principal"
                            value={beneficioIntermedio}
                            onChange={(e) => setBeneficioIntermedio(e.target.value)}
                        />
                        <p className="text-sm text-muted-foreground">Si lo dejás vacío, se usa el beneficio principal.</p>
                    </div>
                )}

                <Button onClick={guardar} disabled={guardando}>
                    <Save className="h-4 w-4 mr-2" />
                    {guardando ? 'Guardando...' : 'Guardar'}
                </Button>
            </Card>

            <div className="text-sm text-muted-foreground space-y-2 max-w-xl">
                <p>
                    Pasale a tus clientes fieles el link: {origin}/fidelidad/alta/&lt;código&gt;. El código se
                    configura en la variable de entorno CREDENCIAL_CODIGO.
                </p>
                <p>Cada turno de un cliente con tarjeta de fidelidad que marques como Completado suma un sello.</p>
            </div>
        </div>
    );
}
