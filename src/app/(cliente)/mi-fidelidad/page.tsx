import Header from '@/components/cliente/Header';
import Footer from '@/components/cliente/Footer';
import MiFidelidad from './MiFidelidad';

export const metadata = { title: 'Tarjeta de Fidelidad | Tarrito Barber Shop' };

export default function MiFidelidadPage() {
    return (
        <>
            <Header />
            <main className="flex-1 py-8 px-4 bg-muted/30">
                <div className="mx-auto max-w-[420px]">
                    <MiFidelidad />
                </div>
            </main>
            <Footer />
        </>
    );
}
