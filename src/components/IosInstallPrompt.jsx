import { useState, useEffect } from 'react';
import { Share, X } from 'lucide-react';

export default function IosInstallPrompt() {
    const [showPrompt, setShowPrompt] = useState(false);

    useEffect(() => {
        // Easter egg / Debugging: Permitir forzar mostrar el popup tocando el título
        const handleToggle = () => setShowPrompt(prev => !prev);
        window.addEventListener('toggle-ios-prompt', handleToggle);

        const urlParams = new URLSearchParams(window.location.search);
        const isForce = urlParams.get('forceIos') === 'true';

        // Detectar si el usuario ya cerró el mensaje antes (y no estamos forzando)
        const hasDismissed = localStorage.getItem('lulo_ios_prompt_dismissed');


        // Detección de dispositivo iOS (incluyendo iPads que se hacen pasar por Mac)
        const userAgent = window.navigator.userAgent.toLowerCase();
        const isIos = /iphone|ipad|ipod/.test(userAgent) || (userAgent.includes("mac") && "ontouchend" in document);
        
        // Verificamos si la app ya se está ejecutando instalada (PWA standalone mode)
        const isInStandaloneMode = ('standalone' in window.navigator && window.navigator.standalone) || window.matchMedia('(display-mode: standalone)').matches;

        if (isForce || (isIos && !isInStandaloneMode && !hasDismissed)) {
            setShowPrompt(true);
        }

        return () => window.removeEventListener('toggle-ios-prompt', handleToggle);
    }, []);

    const dismissPrompt = () => {
        setShowPrompt(false);
        localStorage.setItem('lulo_ios_prompt_dismissed', 'true');
    };

    if (!showPrompt) return null;

    return (
        <div className="fixed bottom-20 left-4 right-4 bg-white/95 backdrop-blur shadow-xl border border-[#4a6658]/20 rounded-2xl p-4 z-50 animate-slide-up flex flex-col gap-3">
            <button onClick={dismissPrompt} className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-gray-600 rounded-full">
                <X size={16} />
            </button>
            
            <div className="flex items-start gap-3">
                <img src="/lulo-logo.jpg" alt="Lulo Logo" className="w-12 h-12 rounded-xl shadow-sm shrink-0" />
                <div className="flex-1">
                    <h4 className="font-bold text-[#4a6658] text-sm leading-tight mb-1">¡Instalá Lulo Prode!</h4>
                    <p className="text-xs text-gray-600 leading-snug">
                        Para tener Lulo en tu pantalla de inicio como una App nativa.
                    </p>
                </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-3 flex items-center justify-center gap-2 text-xs font-medium text-gray-700 border border-gray-100">
                1. Tocá el botón <Share size={16} className="text-[#007aff]" /> <br className="hidden sm:block" />
                2. Seleccioná <strong>Agregar a inicio</strong>
            </div>

            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-b border-r border-[#4a6658]/20 rotate-45"></div>
        </div>
    );
}
