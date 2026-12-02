export type CredencialCliente = {
    nombre: string;
    telefono: string;
    email: string;
    creada: string; // ISO
};

const KEY = 'tarrito-credencial';

export function leerCredencial(): CredencialCliente | null {
    try {
        const raw = window.localStorage.getItem(KEY);
        if (!raw) return null;
        const c = JSON.parse(raw);
        if (
            c && typeof c.nombre === 'string' && typeof c.telefono === 'string' &&
            typeof c.email === 'string' && typeof c.creada === 'string' && c.nombre && c.telefono
        ) {
            return c as CredencialCliente;
        }
    } catch {
        // localStorage no disponible o JSON inválido
    }
    return null;
}

export function guardarCredencial(c: CredencialCliente): boolean {
    try {
        window.localStorage.setItem(KEY, JSON.stringify(c));
        return true;
    } catch {
        return false;
    }
}

export const TELEFONO_REGEX = /^\+?\d{10,15}$/;
export const limpiarTelefono = (t: string) => t.replace(/[\s-]/g, '');
