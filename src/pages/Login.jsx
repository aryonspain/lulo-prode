import { useState } from 'react';
import { supabase } from '../supabaseClient';
import { Mail, Lock, User, ArrowRight } from 'lucide-react';
import { APP_CONFIG } from '../config';

export default function Login() {
    // Si hay un código promocional guardado y requiere QR, asumimos que viene del QR
    const [isSignUp, setIsSignUp] = useState(() => APP_CONFIG.requireQR ? !!localStorage.getItem('lulo_promo_code') : false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [alias, setAlias] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        if (isSignUp) {
            if (!alias.trim()) {
                setLoading(false);
                return alert("¡Ponete un alias para el juego!");
            }

            const { error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        alias: alias.trim(),
                        tenant_id: APP_CONFIG.tenant
                    }
                }
            });

            if (error) {
                alert(error.message);
            } else {
                alert("¡Cuenta creada con éxito! Ya podés iniciar sesión.");
                setEmail('');
                setPassword('');
                setAlias('');
                setIsSignUp(false);
            }
        } else {
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) alert(error.message);
        }

        setLoading(false);
    };

    // Autenticación oficial con Google OAuth
    const handleGoogleLogin = async () => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: window.location.origin
            }
        });
        if (error) alert(error.message);
    };

    return (
        <div className="min-h-screen bg-[#efebdc]/20 flex flex-col justify-center items-center p-4">
            <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-[#4a6658]/10 shadow-sm">

                {/* LOGO LULO */}
                <div className="flex flex-col items-center mb-6 text-center">
                    <img
                        src={APP_CONFIG.logo}
                        alt={APP_CONFIG.name}
                        className="w-44 h-auto object-contain mb-2"
                    />
                    <p className="text-xs font-bold uppercase tracking-widest text-[#4a6658] font-mono">
                        {isSignUp ? 'Creá tu cuenta de jugador' : 'Torneo de Pronósticos'}
                    </p>
                </div>

                {/* BOTÓN DE GOOGLE */}
                <button
                    onClick={handleGoogleLogin}
                    type="button"
                    className="w-full py-3 mb-5 border-2 border-[#4a6658]/20 hover:border-[#4a6658] text-[#4a6658] font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-sm shadow-xs"
                >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                        <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.114-5.136 4.114A5.72 5.72 0 0 1 8.24 12.8a5.72 5.72 0 0 1 5.751-5.714c1.478 0 2.827.548 3.87 1.451l3.123-3.123A9.91 9.91 0 0 0 13.99 2 9.99 9.99 0 0 0 4 12a9.99 9.99 0 0 0 9.99 10c5.55 0 10.01-4.45 10.01-10 0-.685-.06-1.353-.171-2H12.24z" />
                    </svg>
                    Ingresar con Google
                </button>

                <div className="relative flex py-2 items-center my-2">
                    <div className="flex-grow border-t border-gray-200"></div>
                    <span className="flex-shrink mx-4 text-xs font-bold text-gray-400 font-mono uppercase">o usar correo</span>
                    <div className="flex-grow border-t border-gray-200"></div>
                </div>

                {/* FORMULARIO TRADICIONAL */}
                <form onSubmit={handleSubmit} className="space-y-4">

                    {isSignUp && (
                        <div className="space-y-1">
                            <label className="text-xs font-bold uppercase tracking-wider text-[#4a6658] block">Tu Alias en el juego</label>
                            <div className="relative">
                                <User className="absolute left-3.5 top-3.5 text-[#4a6658]/40" size={18} />
                                <input
                                    type="text"
                                    placeholder="Ej: CafeMundialista"
                                    value={alias}
                                    onChange={(e) => setAlias(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 bg-[#4a6658]/5 border border-[#4a6658]/20 rounded-xl font-medium outline-none focus:border-[#4a6658] focus:ring-1 focus:ring-[#4a6658] text-[#1e2f25] transition-all"
                                    required
                                />
                            </div>
                        </div>
                    )}

                    <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-[#4a6658] block">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3.5 top-3.5 text-[#4a6658]/40" size={18} />
                            <input
                                type="email"
                                placeholder="tu@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-11 pr-4 py-3 bg-[#4a6658]/5 border border-[#4a6658]/20 rounded-xl font-medium outline-none focus:border-[#4a6658] focus:ring-1 focus:ring-[#4a6658] text-[#1e2f25] transition-all"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-[#4a6658] block">Contraseña</label>
                        <div className="relative">
                            <Lock className="absolute left-3.5 top-3.5 text-[#4a6658]/40" size={18} />
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-11 pr-4 py-3 bg-[#4a6658]/5 border border-[#4a6658]/20 rounded-xl font-medium outline-none focus:border-[#4a6658] focus:ring-1 focus:ring-[#4a6658] text-[#1e2f25] transition-all"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3.5 bg-[#4a6658] hover:bg-[#385044] text-white font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 mt-6 disabled:opacity-50"
                    >
                        {loading ? 'Procesando...' : isSignUp ? 'Registrarme' : 'Iniciar Sesión'}
                        {!loading && <ArrowRight size={18} />}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <button
                        onClick={() => {
                            setIsSignUp(!isSignUp);
                            setEmail('');
                            setPassword('');
                            setAlias('');
                        }}
                        className="text-sm font-bold text-[#4a6658] hover:text-[#385044] transition-colors"
                    >
                        {isSignUp ? '¿Ya tenés cuenta? Ingresá acá' : '¿No tenés cuenta? Registrate gratis'}
                    </button>
                </div>

            </div>
        </div>
    );
}
