import { APP_CONFIG } from '../config';

const Prizes = () => {
    const isTaTeTi = APP_CONFIG.tenant === 'tatetimundial';

    if (isTaTeTi) {
        return (
            <div className="flex flex-col gap-6 animate-fade-in-up pb-8">
                <div className="bg-white/90 backdrop-blur rounded-2xl p-6 shadow-xl border border-tenant-accent/20">
                    <h2 className="text-xl font-black text-tenant-text mb-4 text-center">¡PREMIOS MUNDIALES! 🏆</h2>
                    
                    <div className="space-y-4">
                        <div className="rounded-xl p-4 text-white shadow-lg relative overflow-hidden" style={{ background: 'linear-gradient(to right, var(--color-primary), var(--color-accent))' }}>
                            <div className="absolute top-0 right-0 -mt-4 -mr-4 text-6xl opacity-20 transform rotate-12">🥇</div>
                            <div className="font-bold text-sm opacity-90 uppercase tracking-widest mb-1">Primer Premio</div>
                            <div className="text-xl font-black">Salida con Messi o Antonella (Vos elegís) 😎</div>
                            <div className="text-sm mt-2 opacity-90">*(Sujeto a que te atiendan el teléfono y no tengan planes con los nenes)</div>
                        </div>

                        <div className="bg-white rounded-xl p-4 border-2 border-tenant-accent/30 shadow-md">
                            <div className="font-bold text-tenant-accent text-sm uppercase tracking-widest mb-1">Segundo Premio 🥈</div>
                            <div className="text-lg font-black text-tenant-text">Asado con el Dibu Martínez y un Fernandito 🥩🦅</div>
                            <div className="text-sm text-gray-500 mt-1">Él ataja las chinchulines para que no se quemen. ¡Mirá que te como, hermano! 🧤</div>
                        </div>

                        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                            <div className="font-bold text-gray-500 text-sm uppercase tracking-widest mb-1">Tercer Premio 🥉</div>
                            <div className="text-lg font-bold text-tenant-text">Un viaje de ida a Qatar... en Google Maps 🗺️✈️</div>
                            <div className="text-sm text-gray-500 mt-1">Con street view incluído para ver el estadio de Lusail desde el sillón. ¡Ponele onda! 🐪</div>
                        </div>
                    </div>
                    <div className="mt-6 text-center text-xs text-gray-500 font-medium">
                        *Los premios son ilustrativos y con fines recreativos. ¡Lo importante es competir y divertirse!
                    </div>
                </div>
            </div>
        );
    }

    // Default Lulo Prizes
    return (
        <div className="flex flex-col gap-6 animate-fade-in-up pb-8">
            <div className="bg-white/90 backdrop-blur rounded-2xl p-6 shadow-xl border border-tenant-primary/20">
                <h2 className="text-xl font-black text-tenant-text mb-4 text-center">🏆 ¡PREMIOS LULO PRODE! 🏆</h2>
                <div className="space-y-4">
                    <div className="rounded-xl p-4 text-white shadow-lg relative overflow-hidden" style={{ background: 'linear-gradient(to right, var(--color-primary), var(--color-accent))' }}>
                        <div className="absolute top-0 right-0 -mt-4 -mr-4 text-6xl opacity-20 transform rotate-12">🥇</div>
                        <div className="font-bold text-sm opacity-90 uppercase tracking-widest mb-1">Primer Premio</div>
                        <div className="text-xl font-black">Café Gratis por 1 Año ☕</div>
                    </div>
                    <div className="bg-white rounded-xl p-4 border-2 border-tenant-accent/30 shadow-md">
                        <div className="font-bold text-tenant-accent text-sm uppercase tracking-widest mb-1">Segundo Premio 🥈</div>
                        <div className="text-lg font-black text-tenant-text">Kit Barista Profesional 🫖</div>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                        <div className="font-bold text-gray-500 text-sm uppercase tracking-widest mb-1">Tercer Premio 🥉</div>
                        <div className="text-lg font-bold text-tenant-text">10 Cupones de Lulo Especial 🎟️</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Prizes;
