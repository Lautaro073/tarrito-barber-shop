'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Crown, Gift, Scissors } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { guardarCredencial, leerCredencial, type CredencialCliente } from '@/lib/credencial';
import { beneficioDe, progresoCredencial } from '@/lib/credencial-progreso';
import { fuenteDisplay } from './fuente';
import './fidelidad.css';

type Progreso = { creada?: string; completados: number; cortesRequeridos: number; premioIntermedio?: number; beneficioIntermedio?: string; beneficio: string; activa: boolean };

const KEY_VISTOS = 'tarrito-fidelidad-vistos';
const KEY_PREMIO = 'tarrito-fidelidad-premio-visto';
const STAGGER = 400;
const TOPE = 1600; // duración máxima de la secuencia de sellos (ms)

function leerVistos(): number {
    try {
        const n = Number(localStorage.getItem(KEY_VISTOS));
        return Number.isFinite(n) && n > 0 ? n : 0;
    } catch {
        return 0;
    }
}
function guardarVistos(n: number) {
    try {
        localStorage.setItem(KEY_VISTOS, String(n));
    } catch {}
}

function premioVisto(): string | null {
    try {
        return localStorage.getItem(KEY_PREMIO);
    } catch {
        return null;
    }
}

function Poste() {
    return <span className="fid-pole-mini" aria-hidden="true" />;
}

export default function MiFidelidad() {
    const [cargado, setCargado] = useState(false);
    const [cred, setCred] = useState<CredencialCliente | null>(null);
    const [progreso, setProgreso] = useState<Progreso | null>(null);
    const [cargandoProgreso, setCargandoProgreso] = useState(false);
    const [errorProgreso, setErrorProgreso] = useState(false);
    const [desde0, setDesde0] = useState(0); // sellos ya vistos: se pintan sin animar
    const [paso, setPaso] = useState(STAGGER);
    const [modal, setModal] = useState(false);
    const timers = useRef<number[]>([]);

    const aplicar = useCallback((p: Progreso) => {
        setProgreso(p);
        if (!p.activa) return;
        const { sellos, premioActual } = progresoCredencial(p.completados, p.cortesRequeridos, p.premioIntermedio);
        const lleno = sellos;
        const vistos = leerVistos();
        const base = lleno < vistos ? lleno : vistos; // ciclo nuevo: sin animación
        const pasoMs = Math.min(STAGGER, TOPE / Math.max(1, lleno - base));
        setDesde0(base);
        setPaso(pasoMs);
        guardarVistos(lleno);
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (premioActual && premioVisto() !== String(p.completados)) {
            const espera = reduce ? 0 : (lleno - base) * pasoMs + 900;
            timers.current.push(window.setTimeout(() => {
                setModal(true);
                try {
                    localStorage.setItem(KEY_PREMIO, String(p.completados));
                } catch {}
            }, espera));
        }
        if (reduce) return;
        for (let i = base; i < lleno; i++) {
            // el impacto cae ~40% dentro de la animación de 700ms
            timers.current.push(window.setTimeout(() => navigator.vibrate?.(25), (i - base) * pasoMs + 280));
        }
    }, []);

    const cargar = useCallback((c: CredencialCliente) => {
        const demo = process.env.NODE_ENV !== 'production' ? new URLSearchParams(window.location.search) : null;
        const n = demo?.get('demo');
        if (demo && n) {
            if (demo.get('reset') === '1') {
                guardarVistos(0);
                try {
                    localStorage.removeItem(KEY_PREMIO);
                } catch {}
            }
            aplicar({ completados: Math.max(0, parseInt(n, 10) || 0), cortesRequeridos: 10, premioIntermedio: 5, beneficioIntermedio: '', beneficio: 'Corte gratis', activa: true });
            return;
        }
        setCargandoProgreso(true);
        setErrorProgreso(false);
        fetch(`/api/credencial/progreso?telefono=${encodeURIComponent(c.telefono)}`, { cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : Promise.reject()))
            .then((p: Progreso) => {
                if (p.creada && p.creada !== c.creada) {
                    const nueva = { ...c, creada: p.creada };
                    guardarCredencial(nueva);
                    setCred(nueva);
                }
                aplicar(p);
            })
            .catch(() => setErrorProgreso(true))
            .finally(() => setCargandoProgreso(false));
    }, [aplicar]);

    useEffect(() => {
        let c = leerCredencial();
        if (!c && process.env.NODE_ENV !== 'production' && new URLSearchParams(window.location.search).has('demo')) {
            c = { nombre: 'Juan Pérez', telefono: '3865123456', email: 'juan@correo.com', creada: new Date().toISOString() };
        }
        /* eslint-disable react-hooks/set-state-in-effect -- leer localStorage solo en cliente */
        setCred(c);
        setCargado(true);
        /* eslint-enable react-hooks/set-state-in-effect */
        if (c) cargar(c);
        const t = timers.current;
        return () => t.forEach(clearTimeout);
    }, [cargar]);

    const display = fuenteDisplay.className;

    if (!cargado) {
        return (
            <div className="fid-root" role="status">
                <Poste />
                <p className="text-center text-muted-foreground">Cargando...</p>
            </div>
        );
    }

    if (!cred) {
        return (
            <div className="fid-root">
                <div className="fid-leather">
                    <div className="fid-pole" aria-hidden="true" />
                    <div className="fid-state">
                        <p className={`${display} text-xl`}>Tarjeta de Fidelidad</p>
                        <p>Esta sección es para clientes con tarjeta de fidelidad. Pedile el link a tu barbero.</p>
                    </div>
                </div>
            </div>
        );
    }

    const desde = new Date(cred.creada).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
    const activa = !!progreso?.activa;
    const req = progreso?.cortesRequeridos ?? 0;
    const { sellos, premioEn, premioActual, faltanParaPremio: faltan } = activa
        ? progresoCredencial(progreso!.completados, req, progreso!.premioIntermedio)
        : { sellos: 0, premioEn: [] as number[], premioActual: null, faltanParaPremio: 0 };
    const ganado = premioActual !== null;
    const beneficioPremio = activa ? beneficioDe(premioActual ?? sellos + faltan, progreso!.premioIntermedio ?? 0, progreso!.beneficio, progreso!.beneficioIntermedio) : '';
    const lleno = sellos;
    const fin = lleno > desde0 ? (lleno - desde0) * paso + 300 : 0; // premio/confeti arrancan tras el último sello

    return (
        <div className="fid-root">
            <div className={`fid-leather ${ganado ? 'fid-won' : ''}`} style={{ '--end': `${fin}ms` } as React.CSSProperties}>
                <div className="fid-pole" aria-hidden="true" />
                <div className="fid-head">
                    <Image src="/assets/tarritoOscuro.png" alt="Tarrito Barber Shop" width={132} height={44} className="fid-logo" priority />
                    <p className="fid-kicker">Tarjeta de Fidelidad</p>
                    <h1 className={`fid-name ${display}`}>{cred.nombre}</h1>
                    <p className="fid-meta">{cred.telefono}</p>
                    <p className="fid-meta">{cred.email}</p>
                    <p className={`fid-since ${display}`}>Cliente fiel desde {desde}</p>
                </div>

                {cargandoProgreso && (
                    <div className="fid-state" role="status">
                        <Poste />
                        <p>Cargando tu progreso...</p>
                    </div>
                )}

                {errorProgreso && (
                    <div className="fid-state">
                        <p role="alert" className="fid-error">No pudimos cargar tu progreso. Revisá tu conexión e intentá de nuevo.</p>
                        <button type="button" className="fid-btn" onClick={() => cargar(cred)}>Reintentar</button>
                    </div>
                )}

                {activa && (
                    <div className="fid-paper">
                        <p className="fid-benefit">
                            {ganado ? `¡Ganaste: ${beneficioPremio}!` : (faltan === 1 ? `Te falta 1 corte para: ${beneficioPremio}` : `Te faltan ${faltan} cortes para: ${beneficioPremio}`)}
                        </p>
                        <div className="fid-grid" role="img" aria-label={`${lleno} de ${req} cortes`}>
                            {Array.from({ length: req }, (_, i) => {
                                const esPremio = premioEn.includes(i + 1);
                                const relleno = i < lleno;
                                const nuevo = relleno && i >= desde0;
                                const cls = ['fid-slot', relleno ? 'fid-stamp' : 'fid-empty', esPremio ? 'fid-reward-slot' : '', nuevo ? 'fid-new' : ''].join(' ');
                                const style = { '--r': `${((i * 37) % 20) - 10}deg`, '--d': `${(i - desde0) * paso}ms` } as React.CSSProperties;
                                return (
                                    <span key={i} className={cls} style={style}>
                                        {esPremio ? (
                                            <Crown className="h-1/2 w-1/2" aria-hidden="true" />
                                        ) : (
                                            <Scissors className="h-1/2 w-1/2" aria-hidden="true" />
                                        )}
                                    </span>
                                );
                            })}
                        </div>
                        <p className="fid-count">
                            {ganado ? 'Mostrá esta tarjeta en tu próximo turno.' : `${sellos} de ${req} cortes`}
                        </p>
                    </div>
                )}

                {ganado && (
                    <div aria-hidden="true">
                        {Array.from({ length: 14 }, (_, i) => {
                            const Icono = i % 2 ? Scissors : Gift;
                            const color = ['var(--fid-red)', '#fff'][i % 2 ? 0 : 1];
                            const style = { left: `${(i * 53) % 94}%`, color, '--d': `calc(var(--end) + ${(i % 7) * 140}ms)`, '--rot': `${(i % 2 ? 1 : -1) * (200 + i * 20)}deg` } as React.CSSProperties;
                            return <Icono key={i} className="fid-fall h-5 w-5" style={style} />;
                        })}
                    </div>
                )}
            </div>
            <Dialog open={modal} onOpenChange={setModal}>
                <DialogContent className="fid-dialog" showCloseButton={false}>
                    <DialogHeader className="items-center sm:text-center">
                        <Gift className="fid-dialog-gift" aria-hidden="true" />
                        <DialogTitle className={`${display} text-2xl`}>¡Ganaste {beneficioPremio}!</DialogTitle>
                        <DialogDescription>
                            Gracias por ser un cliente fiel de Tarrito Barber Shop. Mostrá tu tarjeta en tu próximo turno para canjearlo.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="sm:justify-center">
                        <button type="button" className="fid-btn" onClick={() => setModal(false)}>¡Genial!</button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
