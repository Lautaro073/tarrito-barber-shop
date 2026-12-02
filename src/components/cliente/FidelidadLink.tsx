'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { CreditCard } from 'lucide-react';
import { leerCredencial } from '@/lib/credencial';

const clases = {
    desktop: 'px-6 py-2.5 border border-input bg-background rounded-lg font-medium hover:bg-accent hover:text-accent-foreground transition-colors',
    mobile: 'p-2 border border-input bg-background rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors',
};

export default function FidelidadLink({ variant }: { variant: 'desktop' | 'mobile' }) {
    // snapshot de servidor false: evita mismatch de hidratación
    const tiene = useSyncExternalStore(() => () => {}, () => !!leerCredencial(), () => false);
    if (!tiene) return null;
    return (
        <Link href="/mi-fidelidad" className={clases[variant]} aria-label="Mi tarjeta de fidelidad">
            {variant === 'mobile' ? <CreditCard className="h-4 w-4" aria-hidden="true" /> : 'Mi tarjeta'}
        </Link>
    );
}
