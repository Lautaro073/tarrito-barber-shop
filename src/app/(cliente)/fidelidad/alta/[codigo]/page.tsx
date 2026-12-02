import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Header from '@/components/cliente/Header';
import Footer from '@/components/cliente/Footer';
import { fuenteDisplay } from '../../../mi-fidelidad/fuente';
import AltaFidelidadForm from './AltaFidelidadForm';

type Props = { params: Promise<{ codigo: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { codigo } = await params;
    return { manifest: '/api/credencial/manifest?c=' + encodeURIComponent(codigo) };
}

export default async function AltaFidelidadPage({ params }: Props) {
    const { codigo } = await params;
    if (!process.env.CREDENCIAL_CODIGO || codigo !== process.env.CREDENCIAL_CODIGO) notFound();

    return (
        <>
            <Header />
            <main className="flex-1 py-8 px-4 bg-muted/30">
                <div className="container mx-auto max-w-md">
                    <div className="text-center mb-8">
                        <h1 className={`text-3xl font-extrabold text-foreground mb-3 ${fuenteDisplay.className}`}>Tu Tarjeta de Fidelidad</h1>
                        <p className="text-muted-foreground">
                            Completá tus datos para activarla. Instalá la app en tu celular para tener tu tarjeta siempre a mano.
                        </p>
                    </div>
                    <AltaFidelidadForm codigo={codigo} />
                </div>
            </main>
            <Footer />
        </>
    );
}
