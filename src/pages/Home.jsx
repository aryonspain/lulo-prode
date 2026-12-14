import { useEffect, useState, useRef } from 'react';
import { supabase } from '../supabaseClient';
import { LogOut, Save, Trophy, Coffee, List, Award, LayoutGrid, Calendar, Sparkles, RefreshCw, MapPin, Lock, ChevronDown, ChevronUp, RotateCcw, Pencil, Check, X, ToggleLeft, ToggleRight, Ticket, BarChart2, MessageSquare, Send, CheckSquare, Trash2, Share2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import IosInstallPrompt from '../components/IosInstallPrompt';
import fifaMatrix from '../utils/fifa_matrix.json';
import TournamentBracket from '../components/TournamentBracket';
import Prizes from '../components/Prizes';
import { APP_CONFIG } from '../config';

const WORLD_CUP_GROUPS = [
    { name: 'Grupo A', teams: ['México', 'Sudáfrica', 'Corea del Sur', 'Chequia'] },
    { name: 'Grupo B', teams: ['Canadá', 'Bosnia', 'Catar', 'Suiza'] },
    { name: 'Grupo C', teams: ['Brasil', 'Marruecos', 'Haití', 'Escocia'] },
    { name: 'Grupo D', teams: ['EEUU', 'Paraguay', 'Australia', 'Turquía'] },
    { name: 'Grupo E', teams: ['Alemania', 'Curazao', 'Costa de Marfil', 'Ecuador'] },
    { name: 'Grupo F', teams: ['Países Bajos', 'Japón', 'Suecia', 'Túnez'] },
    { name: 'Grupo G', teams: ['Bélgica', 'Egipto', 'Irán', 'Nueva Zelanda'] },
    { name: 'Grupo H', teams: ['España', 'Cabo Verde', 'Arabia Saudita', 'Uruguay'] },
    { name: 'Grupo I', teams: ['Francia', 'Senegal', 'Irak', 'Noruega'] },
    { name: 'Grupo J', teams: ['Argentina', 'Argelia', 'Austria', 'Jordania'] },
    { name: 'Grupo K', teams: ['Portugal', 'RD Congo', 'Uzbekistán', 'Colombia'] },
    { name: 'Grupo L', teams: ['Inglaterra', 'Croacia', 'Ghana', 'Panamá'] },
];

const TEAM_FLAGS = {
    'México': 'mx', 'Sudáfrica': 'za', 'Corea del Sur': 'kr', 'Chequia': 'cz',
    'Canadá': 'ca', 'Bosnia': 'ba', 'Catar': 'qa', 'Suiza': 'ch',
    'Brasil': 'br', 'Marruecos': 'ma', 'Haití': 'ht', 'Escocia': 'gb-sct',
    'EEUU': 'us', 'Paraguay': 'py', 'Australia': 'au', 'Turquía': 'tr',
    'Alemania': 'de', 'Curazao': 'cw', 'Costa de Marfil': 'ci', 'Ecuador': 'ec',
    'Países Bajos': 'nl', 'Japón': 'jp', 'Suecia': 'se', 'Túnez': 'tn',
    'Bélgica': 'be', 'Egipto': 'eg', 'Irán': 'ir', 'Nueva Zelanda': 'nz',
    'España': 'es', 'Cabo Verde': 'cv', 'Arabia Saudita': 'sa', 'Uruguay': 'uy',
    'Francia': 'fr', 'Senegal': 'sn', 'Irak': 'iq', 'Noruega': 'no',
    'Argentina': 'ar', 'Argelia': 'dz', 'Austria': 'at', 'Jordania': 'jo',
    'Portugal': 'pt', 'RD Congo': 'cd', 'Uzbekistán': 'uz', 'Colombia': 'co',
    'Inglaterra': 'gb-eng', 'Croacia': 'hr', 'Ghana': 'gh', 'Panamá': 'pa'
};

const ADMIN_EMAIL = import.meta.env.VITE_APP_ADMIN_EMAIL || "aryonspain.ia@gmail.com";

const POLL_TONES = [
    {
        bar: 'bg-[#4a6658]',
        track: 'bg-[#efebdc]',
        badge: 'bg-[#e1e3d6] text-[#4a6658]',
        border: 'border-[#d6d8cb]/90',
        hoverBorder: 'hover:border-[#4a6658]/30',
        label: 'text-[#4a6658]',
    },
    {
        bar: 'bg-[#5d7566]',
        track: 'bg-[#f1ede0]',
        badge: 'bg-[#e4e1d4] text-[#4a6658]',
        border: 'border-[#d3d1c4]/90',
        hoverBorder: 'hover:border-[#5d7566]/30',
        label: 'text-[#4a6658]',
    },
    {
        bar: 'bg-[#683811]',
        track: 'bg-[#f3e8dc]',
        badge: 'bg-[#eadcc9] text-[#683811]',
        border: 'border-[#d8cab7]/90',
        hoverBorder: 'hover:border-[#683811]/30',
        label: 'text-[#4a6658]',
    },
    {
        bar: 'bg-[#7a5a3c]',
        track: 'bg-[#f4eee6]',
        badge: 'bg-[#ede1d3] text-[#683811]',
        border: 'border-[#dccfbe]/90',
        hoverBorder: 'hover:border-[#7a5a3c]/30',
        label: 'text-[#4a6658]',
    },
    {
        bar: 'bg-[#637d6d]',
        track: 'bg-[#eef3ef]',
        badge: 'bg-[#dfe7e1] text-[#4a6658]',
        border: 'border-[#cfdad4]/90',
        hoverBorder: 'hover:border-[#637d6d]/30',
        label: 'text-[#4a6658]',
    },
    {
        bar: 'bg-[#70877a]',
        track: 'bg-[#f0f2eb]',
        badge: 'bg-[#e5e7de] text-[#4a6658]',
        border: 'border-[#d4d8cd]/90',
        hoverBorder: 'hover:border-[#70877a]/30',
        label: 'text-[#4a6658]',
    },
];

const getPollTone = (index) => POLL_TONES[index % POLL_TONES.length];

const PollOptionBar = ({
    option,
    index,
    percent,
    votes,
    hasVoted,
    isSelected,
    isLocked,
    onVote,
    closed = false,
}) => {
    const tone = getPollTone(index);
    const disabled = isLocked || hasVoted || closed;

    return (
        <button
            type="button"
            disabled={disabled}
            onClick={() => !disabled && onVote?.(index)}
            className={`group relative w-full overflow-hidden rounded-xl border px-3 py-2.5 text-left transition-all ${disabled ? 'cursor-default' : 'cursor-pointer hover:-translate-y-[1px] hover:shadow-sm'} ${hasVoted || closed ? `border-[#4a6658]/15 ${tone.track}` : `border-gray-200 bg-white ${tone.hoverBorder}`}`}
        >
            <div
                className={`absolute left-0 top-0 bottom-0 ${tone.bar} transition-all`}
                style={{ width: `${percent}%`, opacity: hasVoted || closed ? 0.95 : 0.82 }}
            />
            <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black ${tone.badge}`}>
                        {index + 1}
                    </span>
                    <span className={`truncate text-[11px] sm:text-xs font-bold ${hasVoted || closed ? 'text-[#23332a]' : 'text-[#1f2d26]'}`}>
                        {option}
                    </span>
                    {isSelected && (
                        <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-black ${hasVoted ? 'bg-[#4a6658] text-white' : 'bg-amber-500 text-white'}`}>
                            {hasVoted ? 'Tu voto' : 'Marcado'}
                        </span>
                    )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    <span className={`text-[11px] font-black ${tone.label}`}>{percent}%</span>
                    <span className="min-w-[2ch] rounded-md bg-white/70 px-1.5 py-0.5 text-[10px] font-black text-gray-500">
                        {votes}
                    </span>
                </div>
            </div>
        </button>
    );
};

export default function Home() {
    const [activeTab, setActiveTab] = useState(APP_CONFIG.hideGroupsTab ? 'matches' : 'groups');
    const [selectedPhase, setSelectedPhase] = useState(APP_CONFIG.startPhase);
    const [matches, setMatches] = useState([]);
    const [predictions, setPredictions] = useState({});
    const [ranking, setRanking] = useState([]);
    const [user, setUser] = useState(null);
    const [allFacts, setAllFacts] = useState([]);
    const [currentFact, setCurrentFact] = useState(null);
    const [adminScores, setAdminScores] = useState({});
    const [expandedGroup, setExpandedGroup] = useState(null);

    // Estados para las Encuestas
    const [polls, setPolls] = useState([]);
    const [myVotes, setMyVotes] = useState({});

    // Inputs de creación de encuestas del Admin
    const [pollQuestion, setPollQuestion] = useState('');
    const [pollOptionsInput, setPollOptionsInput] = useState('');

    // Modos de test y edición de alias
    const [isTestingMode, setIsTestingMode] = useState(APP_CONFIG.forceProdeOpen || false);
    const [isEditingAlias, setIsEditingAlias] = useState(false);
    const [newAliasInput, setNewAliasInput] = useState('');
    const [newAvatarInput, setNewAvatarInput] = useState('☕');
    const [toastMsg, setToastMsg] = useState(null);
    const matchesRef = useRef([]);
    useEffect(() => { matchesRef.current = matches; }, [matches]);

    // Validación por consumo de café
    const [isActivePlayer, setIsActivePlayer] = useState(false);
    const [manualCodeInput, setManualCodeInput] = useState('');

    // Control de paneles deslizables (Previa y VAR)
    const [openPanel, setOpenPanel] = useState(null);
    const [previewData, setPreviewData] = useState(null);
    const [chatMessages, setChatMessages] = useState([]);
    const [newMessageInput, setNewMessageInput] = useState('');
    const [loadingPanel, setLoadingPanel] = useState(false);
    const [predictionStats, setPredictionStats] = useState(null);

    const triggerConfetti = () => {
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#74acdf', '#ffffff'] // Celeste, Blanco
        });
    };

    const handleShareRanking = () => {
        if (navigator.share) {
            navigator.share({
                title: 'Prode Mundial',
                text: `¡Mirá mi posición en el Prode Mundial! 🔥 ¿Y vos, qué café estás tomando?\n\nhttps://lulomundial.web.app/`
            }).catch(console.error);
        } else {
            alert("Compartir no soportado en este navegador.");
        }
    };

    const handleShareMatch = (match) => {
        if (navigator.share) {
            navigator.share({
                title: 'La Previa en Lulo',
                text: `¡Mirá cómo viene la boca de urna para ${match.team_a} vs ${match.team_b} en el Lulo Prode! ⚽☕\n\nhttps://lulomundial.web.app/`
            }).catch(console.error);
        } else {
            alert("Compartir no soportado en este navegador.");
        }
    };

    const chatEndRef = useRef(null);
    const didMountRef = useRef(false);

    const isUserAdmin = user?.email === ADMIN_EMAIL;

    useEffect(() => {
        if (!didMountRef.current) {
            didMountRef.current = true;
            return;
        }

        window.scrollTo(0, 0);
    }, [activeTab]);

    const isRedeemingRef = useRef(false);

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const codeFromUrl = urlParams.get('code');
        // Filtrar códigos largos de OAuth para evitar que borren el código legítimo de Lulo
        if (codeFromUrl && codeFromUrl.length < 30) {
            localStorage.setItem('lulo_promo_code', codeFromUrl);
            window.history.replaceState({}, document.title, window.location.pathname);
        }

        const handlePromoCode = (currentUser) => {
            const storedCode = localStorage.getItem('lulo_promo_code');
            if (storedCode && !isRedeemingRef.current) {
                isRedeemingRef.current = true;
                redeemCodeLogic(currentUser.id, storedCode).finally(() => {
                    isRedeemingRef.current = false;
                });
            }
        };

        supabase.auth.getUser().then(({ data: { user: currentUser } }) => {
            if (currentUser) {
                setUser(currentUser);
                fetchMatches();
                fetchMyPredictions(currentUser.id);
                fetchRanking();
                fetchLuloFacts();
                fetchPollData(currentUser.id);
                checkAndInitializeAlias(currentUser).then(() => handlePromoCode(currentUser));
            }
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            const currentUser = session?.user || null;
            setUser(currentUser);
            if (currentUser) {
                fetchMatches();
                fetchMyPredictions(currentUser.id);
                fetchRanking();
                fetchLuloFacts();
                fetchPollData(currentUser.id);
                checkAndInitializeAlias(currentUser).then(() => handlePromoCode(currentUser));
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    // Escucha activa Realtime para sincronizar encuestas y votos globales
    useEffect(() => {
        if (!user) return;
        const pollsChannel = supabase
            .channel('realtime_polls_channel')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'polls' }, () => {
                fetchPollData(user.id);
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'poll_votes' }, () => {
                fetchPollData(user.id);
            })
            .subscribe();

        const matchChannel = supabase
            .channel('live_matches')
            .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'matches' }, (payload) => {
                const newMatch = payload.new;
                if (newMatch.status === 'final') {
                    const tA = getDynamicTeam(newMatch.id, 'a', matchesRef.current) || newMatch.team_a;
                    const tB = getDynamicTeam(newMatch.id, 'b', matchesRef.current) || newMatch.team_b;
                    const nameA = parseTeam(tA).name;
                    const nameB = parseTeam(tB).name;
                    setToastMsg(`⚽ ¡FINAL! ${nameA} ${newMatch.score_a} - ${newMatch.score_b} ${nameB}`);
                    setTimeout(() => setToastMsg(null), 6000);
                }
                fetchMatches();
                fetchRanking();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(pollsChannel);
            supabase.removeChannel(matchChannel);
        };
    }, [user]);

    useEffect(() => {
        if (!openPanel) {
            setPreviewData(null);
            setChatMessages([]);
            setPredictionStats(null);
            return;
        }

        const matchId = openPanel.match.id;

        if (openPanel.type === 'preview') {
            setLoadingPanel(true);
            supabase.from('match_previews')
                .select('*')
                .eq('match_id', matchId)
                .maybeSingle()
                .then(({ data }) => {
                    setPreviewData(data || {
                        history_notes: "No hay registros recientes oficiales de este choque.",
                        key_player: "Por confirmar en las alineaciones iniciales.",
                        tenant_tips: {}
                    });
                    setLoadingPanel(false);
                });
            supabase.rpc('get_match_prediction_stats', { p_match_id: matchId }).then(({ data }) => setPredictionStats(data));
        }

        if (openPanel.type === 'var') {
            setLoadingPanel(true);

            supabase.from('match_messages')
                .select('*')
                .eq('match_id', matchId)
                .order('created_at', { ascending: true })
                .limit(35)
                .then(({ data }) => {
                    if (data) {
                        setChatMessages(data);
                        setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
                    }
                    setLoadingPanel(false);
                });

            const chatChannel = supabase
                .channel(`room_${matchId}`)
                .on('postgres_changes', {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'match_messages',
                    filter: `match_id=eq.${matchId}`
                }, (payload) => {
                    setChatMessages(prev => [...prev, payload.new]);
                    setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
                })
                .subscribe();

            return () => {
                supabase.removeChannel(chatChannel);
            };
        }
    }, [openPanel]);

    const handleSendChatMessage = async (e) => {
        e.preventDefault();
        if (!newMessageInput.trim() || !user || !openPanel) return;

        const messageText = newMessageInput.trim().substring(0, 100);
        setNewMessageInput('');

        const { error } = await supabase.from('match_messages').insert({
            match_id: openPanel.match.id,
            user_id: user.id,
            display_name: user.user_metadata?.alias || 'Anon',
            message: messageText
        });

        if (error) alert("Error enviando mensaje: " + error.message);
    };

    const checkAndInitializeAlias = async (currentUser) => {
        if (!currentUser) return;

        const { data: profileData } = await supabase
            .from('profiles')
            .select('is_active_player, display_name, avatar_emoji')
            .eq('id', currentUser.id)
            .maybeSingle();

        if (profileData) {
            setIsActivePlayer(!APP_CONFIG.requireQR || profileData.is_active_player || false);
        }

        let finalAlias = currentUser.user_metadata?.alias || profileData?.display_name;

        if (!finalAlias) {
            const email = currentUser.email || "";
            const defaultAlias = email.split('@')[0];
            if (!defaultAlias) return;

            const { data: existing } = await supabase
                .from('user_ranking')
                .select('user_id')
                .ilike('display_name', defaultAlias)
                .neq('user_id', currentUser.id);

            finalAlias = defaultAlias;
            if (existing && existing.length > 0) {
                finalAlias = `${defaultAlias}_${Math.floor(100 + Math.random() * 900)}`;
            }

            await supabase.auth.updateUser({
                data: { alias: finalAlias, avatar_emoji: '☕' }
            });
        }

        await supabase.from('profiles').upsert({
            id: currentUser.id,
            display_name: finalAlias,
            email: currentUser.email,
            avatar_emoji: currentUser.user_metadata?.avatar_emoji || '☕'
        }, { onConflict: 'id' });

        await supabase.rpc('join_tenant', { p_tenant: APP_CONFIG.tenant });

        if (!currentUser.user_metadata?.alias || !currentUser.user_metadata?.avatar_emoji) {
            const { data: { user: updatedUser } } = await supabase.auth.getUser();
            if (updatedUser) setUser(updatedUser);
        }

        fetchRanking();
    };

    const redeemCodeLogic = async (userId, code) => {
        if (!code) return false;
        const cleanedCode = code.trim().toUpperCase();
        console.log("Intentando activar código:", cleanedCode);

        const { data, error } = await supabase.rpc('redeem_coffee_code', {
            user_id: userId,
            input_code: cleanedCode
        });

        if (error) {
            console.error("Error al activar código:", error);
            alert(`❌ El código no pudo ser activado. Es probable que ya esté en uso o sea inválido.`);
            localStorage.removeItem('lulo_promo_code');
            setManualCodeInput('');
            return false;
        } else {
            alert("¡Café validado con éxito! ☕ Cuenta activa.");
            localStorage.removeItem('lulo_promo_code');
            setIsActivePlayer(true);
            setManualCodeInput('');
            return true;
        }
    };

    const handleManualRedeem = async () => {
        if (!user) return alert("Iniciá sesión primero.");
        if (!manualCodeInput.trim()) return alert("Ingresá un código.");
        await redeemCodeLogic(user.id, manualCodeInput);
    };

    const saveNewAlias = async () => {
        const cleanedAlias = newAliasInput.trim();
        if (!cleanedAlias) return alert("El alias no puede estar vacío.");

        if (cleanedAlias.toLowerCase() === user?.user_metadata?.alias?.toLowerCase() && newAvatarInput === user?.user_metadata?.avatar_emoji) {
            setIsEditingAlias(false);
            return;
        }

        const { data: existing } = await supabase
            .from('user_ranking')
            .select('user_id')
            .ilike('display_name', cleanedAlias)
            .neq('user_id', user.id);

        if (existing && existing.length > 0) {
            return alert("❌ Este alias ya está en uso.");
        }

        await supabase.auth.updateUser({ data: { alias: cleanedAlias, avatar_emoji: newAvatarInput } });
        await supabase.from('profiles').upsert({ id: user.id, display_name: cleanedAlias, email: user.email, avatar_emoji: newAvatarInput }, { onConflict: 'id' });

        triggerConfetti();
        setIsEditingAlias(false);
        const { data: { user: updatedUser } } = await supabase.auth.getUser();
        if (updatedUser) setUser(updatedUser);
        fetchRanking();
    };

    const fetchMatches = async () => {
        const { data, error } = await supabase.from('matches').select('*').order('match_date', { ascending: true });
        if (!error) {
            setMatches(data);
            const scoresMap = {};
            data.forEach(m => { scoresMap[m.id] = { score_a: m.score_a ?? '', score_b: m.score_b ?? '', penalties_winner: m.penalties_winner ?? '' }; });
            setAdminScores(scoresMap);
        }
    };

    const fetchMyPredictions = async (userId) => {
        const { data, error } = await supabase.from('predictions').select('*').eq('user_id', userId).eq('tenant_id', APP_CONFIG.tenant);
        if (!error && data) {
            const predsMap = {};
            data.forEach(p => predsMap[p.match_id] = { pred_a: p.pred_a, pred_b: p.pred_b, pred_penalties_winner: p.pred_penalties_winner ?? '' });
            setPredictions(predsMap);
        }
    };

    const fetchRanking = async () => {
        const { data, error } = await supabase.rpc('get_user_ranking_with_points', { p_tenant_id: APP_CONFIG.tenant });
        if (!error && data) {
            setRanking(data.filter(u => u.email?.toLowerCase().trim() !== ADMIN_EMAIL.toLowerCase().trim()));
            return;
        }

        const fallback = await supabase.from('user_ranking').select('*').eq('tenant_id', APP_CONFIG.tenant);
        if (!fallback.error && fallback.data) {
            setRanking(fallback.data.filter(u => u.email?.toLowerCase().trim() !== ADMIN_EMAIL.toLowerCase().trim()));
        }
    };

    const fetchLuloFacts = async () => {
        const { data, error } = await supabase.from('lulo_facts').select('*');
        if (!error && data && data.length > 0) {
            setAllFacts(data);
            setCurrentFact(data[Math.floor(Math.random() * data.length)]);
        }
    };

    const fetchPollData = async (userId) => {
        const { data: summaryData, error: summaryError } = await supabase.rpc('get_polls_with_results', {
            p_tenant_id: APP_CONFIG.tenant
        });

        if (!summaryError && summaryData) {
            setPolls(summaryData);
            setMyVotes(summaryData.reduce((acc, poll) => {
                if (poll.my_vote !== null && poll.my_vote !== undefined) {
                    acc[poll.id] = poll.my_vote;
                }
                return acc;
            }, {}));
            return;
        }

        console.error('No se pudo cargar el resumen de encuestas desde Supabase:', summaryError);
    };

    const handleVote = async (pollId, optionIndex) => {
        if (!isActivePlayer && !isUserAdmin && !isTestingMode) {
            return alert("❌ Cuenta inactiva: Requiere código de café.");
        }
        const { error } = await supabase.from('poll_votes').upsert({
            user_id: user.id,
            poll_id: pollId,
            option_index: optionIndex,
            tenant_id: APP_CONFIG.tenant
        }, { onConflict: 'user_id, poll_id, tenant_id' });

        if (!error) {
            alert("¡Voto registrado! 🗳️");
            fetchPollData(user?.id);
        } else {
            alert("Error al guardar voto: " + error.message);
        }
    };

    const handleCreatePoll = async (e) => {
        e.preventDefault();
        if (!pollQuestion.trim() || !pollOptionsInput.trim()) return alert("Rellená los campos de la encuesta.");

        const optsArray = pollOptionsInput.split(',').map(o => o.trim()).filter(Boolean);
        if (optsArray.length < 2) return alert("Ingresá al menos 2 opciones separadas por coma.");

        const expDate = new Date();
        expDate.setDate(expDate.getDate() + 7);

        const { error } = await supabase.from('polls').insert({
            question: pollQuestion.trim(),
            options: optsArray,
            expires_at: expDate.toISOString(),
            tenant_id: APP_CONFIG.tenant
        });

        if (!error) {
            alert("¡Encuesta publicada en la app! 🎉");
            setPollQuestion('');
            setPollOptionsInput('');
            fetchPollData(user?.id);
        } else {
            alert("Error creando encuesta: " + error.message);
        }
    };

    const handleClosePoll = async (pollId) => {
        if (!window.confirm("¿Querés cerrar esta encuesta ahora mismo y congelar los resultados?")) return;

        const { error } = await supabase
            .from('polls')
            .update({ expires_at: new Date().toISOString() })
            .eq('id', pollId);

        if (!error) {
            alert("Encuesta cerrada con éxito 🔒");
            fetchPollData(user?.id);
        } else {
            alert("Error al cerrar encuesta: " + error.message);
        }
    };

    const handleDeletePoll = async (pollId) => {
        if (!window.confirm("🚨 ¡ELIMINACIÓN CRÍTICA!\n\n¿Estás seguro de eliminar permanentemente esta encuesta? Se borrarán todos los registros y votos de la base de datos de forma irreversible.")) return;

        const { error } = await supabase
            .from('polls')
            .delete()
            .eq('id', pollId);

        if (!error) {
            alert("¡Encuesta eliminada definitivamente! 🗑️");
            fetchPollData(user?.id);
        } else {
            alert("Error al eliminar encuesta: " + error.message);
        }
    };

    const rotateFact = () => {
        if (allFacts.length <= 1) return;
        let nextIdx;
        do { nextIdx = Math.floor(Math.random() * allFacts.length); } while (allFacts[nextIdx].id === currentFact?.id);
        setCurrentFact(allFacts[nextIdx]);
    };

    const phaseMap = {
        "386": "16avos", "387": "16avos", "388": "16avos", "389": "16avos", "390": "16avos", "391": "16avos", "392": "16avos", "393": "16avos", "394": "16avos", "395": "16avos", "396": "16avos", "397": "16avos", "398": "16avos", "399": "16avos", "400": "16avos", "401": "16avos",
        "402": "octavos", "403": "octavos", "404": "octavos", "405": "octavos", "406": "octavos", "407": "octavos", "408": "octavos", "409": "octavos",
        "410": "cuartos", "411": "cuartos", "412": "cuartos", "413": "cuartos",
        "414": "semis", "415": "semis",
        "416": "final", "417": "final"
    };

    const autoArmarLlaves = async () => {
        if (!window.confirm("🚨 ¿Seguro que deseas calcular las posiciones y armar las llaves? Solo se asignarán los equipos matemáticamente confirmados o de grupos ya cerrados.")) return;

        const standings = calculateStandings();
        const primeros = [];
        const segundos = [];
        const terceros = [];

        // Determine locks based on matches
        const allGroupMatches = matches.filter(m => getMatchPhase(m) === 'grupos');
        const isGroupStageFinished = allGroupMatches.length > 0 && allGroupMatches.every(m => m.status === 'final');

        Object.keys(standings).forEach(groupName => {
            const teams = standings[groupName];
            if (teams.length < 4) return;

            const groupMatches = allGroupMatches.filter(m => WORLD_CUP_GROUPS.find(g => g.name === groupName)?.teams.includes(m.team_a) && WORLD_CUP_GROUPS.find(g => g.name === groupName)?.teams.includes(m.team_b));
            const isGroupFinished = groupMatches.length === 6 && groupMatches.every(m => m.status === 'final');

            const t1 = teams[0];
            const t2 = teams[1];
            const t3 = teams[2];

            let firstLocked = false;
            let secondLocked = false;

            if (isGroupFinished) {
                firstLocked = true;
                secondLocked = true;
            }

            if (firstLocked) primeros.push({ ...t1, group: groupName });
            if (secondLocked) segundos.push({ ...t2, group: groupName });

            if (isGroupStageFinished) terceros.push({ ...t3, group: groupName });
        });

        terceros.sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf);
        const mejoresTerceros = terceros.slice(0, 8);

        // LÓGICA MATRIZ FIFA 495 COMBINACIONES
        let assignedTerceros = [...mejoresTerceros];
        if (isGroupStageFinished && mejoresTerceros.length === 8) {
            const sortedLetters = mejoresTerceros.map(t => t.group.replace('Grupo ', '').trim()).sort();
            const comboKey = sortedLetters.join(',');
            const matrixAssignment = fifaMatrix[comboKey];
            if (matrixAssignment) {
                assignedTerceros = matrixAssignment.map(letter => {
                    const groupName = `Grupo ${letter}`;
                    return mejoresTerceros.find(t => t.group === groupName);
                }).filter(Boolean);
                if (assignedTerceros.length !== 8) assignedTerceros = [...mejoresTerceros]; // fallback
            }
        }

        const { data: allKnockouts, error: fetchErr } = await supabase.from('matches')
            .select('*')
            .gte('id', 386)
            .order('id');

        if (fetchErr) return alert("Error fetching knockout matches: " + fetchErr.message);

        const matches16 = allKnockouts.filter(m => m.id >= 386 && m.id <= 401);

        let thirdIndex = 0;
        const getTeamString = (placeholder) => {
            const rawPlaceholder = placeholder.includes('|') ? placeholder.split('|')[1].trim() : placeholder;

            if (rawPlaceholder.includes('1° Grupo')) {
                const letter = rawPlaceholder.split(' ')[2];
                const groupName = `Grupo ${letter}`;
                const team = primeros.find(t => t.group === groupName);
                return team ? `${team.name}|1° ${groupName}` : placeholder; // return existing if not locked
            }
            if (rawPlaceholder.includes('2° Grupo')) {
                const letter = rawPlaceholder.split(' ')[2];
                const groupName = `Grupo ${letter}`;
                const team = segundos.find(t => t.group === groupName);
                return team ? `${team.name}|2° ${groupName}` : placeholder;
            }
            if (rawPlaceholder.includes('Mejor 3°')) {
                if (!isGroupStageFinished) return placeholder; // No se asignan terceros hasta el final
                const team = assignedTerceros[thirdIndex++];
                return team ? `${team.name}|Mejor 3° (${team.group})` : placeholder;
            }
            return placeholder;
        };

        for (const match of matches16) {
            const newA = getTeamString(match.team_a);
            const newB = getTeamString(match.team_b);
            if (newA !== match.team_a || newB !== match.team_b) {
                await supabase.from('matches').update({ team_a: newA, team_b: newB }).eq('id', match.id);
            }
        }

        // --- AUTOMATIZACIÓN DE 8VOS ---
        const { data: freshKnockouts } = await supabase.from('matches').select('*').gte('id', 386).order('id');
        const findM = (id) => freshKnockouts?.find(m => m.id === id);

        const getW = (id) => {
            const m = findM(id);
            if (!m || m.status !== 'final') return null;
            let w = null;
            if (m.score_a > m.score_b) w = m.team_a;
            else if (m.score_b > m.score_a) w = m.team_b;
            else if (m.penalties_winner === 'a') w = m.team_a;
            else if (m.penalties_winner === 'b') w = m.team_b;
            if (!w) return null;
            return `${w.split('|')[0].trim()}|Clasificado`;
        };

        const m8vos = [
            { id: 402, a: 388, b: 391 }, { id: 403, a: 386, b: 389 },
            { id: 404, a: 397, b: 396 }, { id: 405, a: 395, b: 394 },
            { id: 406, a: 387, b: 390 }, { id: 407, a: 392, b: 393 },
            { id: 408, a: 400, b: 399 }, { id: 409, a: 398, b: 401 }
        ];

        for (const m of m8vos) {
            const wa = getW(m.a) || findM(m.id)?.team_a;
            const wb = getW(m.b) || findM(m.id)?.team_b;
            if (wa !== findM(m.id)?.team_a || wb !== findM(m.id)?.team_b) {
                await supabase.from('matches').update({ team_a: wa, team_b: wb }).eq('id', m.id);
            }
        }

        alert("¡Llaves actualizadas! Los cruces de 8vos y posiciones fueron automatizados.");
        fetchMatches();
    };

    const getMatchPhase = (match) => {
        if (phaseMap[match.id]) return phaseMap[match.id];

        const ta = match.team_a;
        if (!ta) return 'grupos';
        if (ta.includes('1° Grupo') || ta.includes('2° Grupo') || ta.includes('Mejor 3°')) return '16avos';
        if (ta.includes('Ganador Llave')) return 'octavos';
        if (ta.includes('Ganador Octavos')) return 'cuartos';
        if (ta.includes('Ganador Cuartos')) return 'semis';
        if (ta.includes('Ganador Semi') || ta.includes('Perdedor Semi')) return 'final';
        return 'grupos';
    };

    const parseTeam = (teamStr) => {
        if (!teamStr) return { name: '', detail: '' };
        const parts = teamStr.split('|');
        return {
            name: parts[0].trim(),
            detail: parts[1] ? parts[1].trim() : ''
        };
    };

    const isMatchLocked = (match) => {
        if (match.status === 'final') return true;
        return (new Date(match.match_date).getTime() - new Date().getTime()) < (5 * 60 * 1000);
    };

    const handlePredictionChange = (matchId, field, value) => {
        setPredictions(prev => ({ ...prev, [matchId]: { ...prev[matchId], [field]: field === 'pred_penalties_winner' ? value : parseInt(value) || 0 } }));
    };

    const savePrediction = async (matchId) => {
        if (!isActivePlayer && !isUserAdmin && !isTestingMode) {
            return alert("❌ Cuenta inactiva: Requiere código de café.");
        }
        const match = matches.find(m => m.id === matchId);
        if (!match || match.status === 'final') return;

        if (!isTestingMode && isMatchLocked(match)) {
            return alert("❌ Pronóstico cerrado.");
        }

        const pred = predictions[matchId];
        if (pred?.pred_a === undefined || pred?.pred_b === undefined) return alert("Cargá ambos resultados");

        const { error } = await supabase.from('predictions').upsert({
            user_id: user.id, match_id: matchId, pred_a: pred.pred_a, pred_b: pred.pred_b, pred_penalties_winner: pred.pred_penalties_winner || null, tenant_id: APP_CONFIG.tenant
        }, { onConflict: 'user_id, match_id, tenant_id' });

        if (!error) { triggerConfetti(); rotateFact(); }
    };

    const handleAdminScoreChange = (matchId, field, value) => {
        setAdminScores(prev => ({ ...prev, [matchId]: { ...prev[matchId], [field]: value } }));
    };

    const saveOfficialScore = async (matchId) => {
        const score = adminScores[matchId];
        if (score.score_a === '' || score.score_b === '') return alert("Rellená ambos casilleros.");
        await supabase.from('matches').update({ score_a: parseInt(score.score_a), score_b: parseInt(score.score_b), penalties_winner: score.penalties_winner || null, status: 'final' }).eq('id', matchId);
        alert("¡Resultado oficial guardado!"); fetchMatches(); fetchRanking();
    };

    const resetOfficialScore = async (matchId) => {
        if (!window.confirm("¿Estás seguro de resetear este partido a pendiente?")) return;
        await supabase.from('matches').update({ score_a: null, score_b: null, penalties_winner: null, status: 'pending' }).eq('id', matchId);
        fetchMatches(); fetchRanking();
    };

    const calculateStandings = () => {
        const standings = {};
        WORLD_CUP_GROUPS.forEach(g => { standings[g.name] = g.teams.map(t => ({ name: t, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dg: 0, pts: 0 })); });
        matches.forEach(m => {
            if (m.status !== 'final') return;
            let gName = null, ta = null, tb = null;
            for (const g of WORLD_CUP_GROUPS) {
                ta = standings[g.name].find(t => t.name === m.team_a);
                tb = standings[g.name].find(t => t.name === m.team_b);
                if (ta && tb) { gName = g.name; break; }
            }
            if (!gName) return;
            ta.j++; tb.j++; ta.gf += m.score_a; ta.gc += m.score_b; tb.gf += m.score_b; tb.gc += m.score_a;
            if (m.score_a > m.score_b) { ta.g++; ta.pts += 3; tb.p++; }
            else if (m.score_a < m.score_b) { tb.g++; tb.pts += 3; ta.p++; }
            else { ta.e++; ta.pts++; tb.e++; tb.pts++; }
            ta.dg = ta.gf - ta.gc; tb.dg = tb.gf - tb.gc;
        });
        Object.keys(standings).forEach(k => standings[k].sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf));
        return standings;
    };

    const groupStandings = calculateStandings();
    const getGroupMatches = (gName) => {
        const g = WORLD_CUP_GROUPS.find(gr => gr.name === gName);
        return g ? matches.filter(m => g.teams.includes(m.team_a) && g.teams.includes(m.team_b)) : [];
    };

    const renderFlag = (teamName) => {
        const code = TEAM_FLAGS[teamName];
        return code ? <img src={`https://flagcdn.com/w40/${code}.png`} alt={teamName} className="w-5 h-3.5 object-cover border border-black/10 rounded-sm shrink-0 inline-block" /> : null;
    };

    const formatMatchDate = (dateString) => {
        const d = new Date(dateString);
        const f = d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'short' });
        return `${f.charAt(0).toUpperCase() + f.slice(1)} - ${d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })} hs`;
    };

    const filteredMatches = matches.filter(match => getMatchPhase(match) === selectedPhase);

    // LÓGICA DE FILTRADO Y TOPES DE ENCUESTAS
    const activePolls = polls.filter(p => new Date(p.expires_at).getTime() >= new Date().getTime());
    const closedPolls = polls.filter(p => new Date(p.expires_at).getTime() < new Date().getTime());

    const displayedActive = activePolls.slice(0, 5);
    const displayedClosed = closedPolls.slice(0, Math.max(0, 10 - displayedActive.length));

    const KNOCKOUT_DEPENDENCIES = {
        402: { a: 388, b: 391 }, 403: { a: 386, b: 389 }, 404: { a: 397, b: 396 }, 405: { a: 395, b: 394 },
        406: { a: 387, b: 390 }, 407: { a: 392, b: 393 }, 408: { a: 400, b: 399 }, 409: { a: 398, b: 401 },
        410: { a: 402, b: 403 }, 411: { a: 404, b: 405 }, 412: { a: 406, b: 407 }, 413: { a: 408, b: 409 },
        414: { a: 410, b: 411 }, 415: { a: 412, b: 413 },
        416: { a: 414, b: 415, loser: true }, 417: { a: 414, b: 415 }
    };

    const getDynamicTeam = (matchId, teamKey, sourceMatches = matches) => {
        const match = sourceMatches.find(m => m.id === matchId);
        if (!match) return '';
        
        const deps = KNOCKOUT_DEPENDENCIES[matchId];
        if (deps) {
            const sourceMatch = sourceMatches.find(m => m.id === deps[teamKey]);
            if (sourceMatch && sourceMatch.status === 'final') {
                const getW = (m, wantLoser) => {
                    let w = null, l = null;
                    if (m.score_a > m.score_b) { w = m.team_a; l = m.team_b; }
                    else if (m.score_b > m.score_a) { w = m.team_b; l = m.team_a; }
                    else if (m.penalties_winner === 'a') { w = m.team_a; l = m.team_b; }
                    else if (m.penalties_winner === 'b') { w = m.team_b; l = m.team_a; }
                    
                    const res = wantLoser ? l : w;
                    return res ? `${res.split('|')[0].trim()}|Clasificado` : null;
                };
                const resolved = getW(sourceMatch, deps.loser);
                if (resolved) return resolved;
            }
        }
        return match[`team_${teamKey}`];
    };

    return (
        <div className="min-h-[100dvh] bg-[#efebdc]/25 pb-[calc(4.5rem+env(safe-area-inset-bottom))] relative overflow-x-hidden">
            {/* HEADER */}
            <div className="p-4 flex justify-between items-center bg-white border-b border-[#4a6658]/10 sticky top-0 z-40 shadow-sm">
                <div className="flex items-center gap-3">
                    <img src={APP_CONFIG.logo} alt="Logo" className="h-12 w-auto object-contain rounded-lg shrink-0" />
                    <div className="flex flex-col">
                        <span onClick={() => window.dispatchEvent(new Event('toggle-ios-prompt'))} className="font-black text-base text-[#4a6658] tracking-tight leading-none cursor-pointer">{APP_CONFIG.name}</span>
                        {user && (
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                                {isEditingAlias ? (
                                    <div className="flex items-center gap-1 bg-[#efebdc]/20 p-1 rounded-md border border-[#4a6658]/20">
                                        <select value={newAvatarInput} onChange={(e) => setNewAvatarInput(e.target.value)} className="bg-transparent text-sm outline-none cursor-pointer">
                                            <option value="☕">☕</option>
                                            <option value="⚽">⚽</option>
                                            <option value="🔥">🔥</option>
                                            <option value="🏆">🏆</option>
                                            <option value="🧉">🧉</option>
                                            <option value="⭐">⭐</option>
                                        </select>
                                        <input type="text" value={newAliasInput} onChange={(e) => setNewAliasInput(e.target.value)} className="text-[11px] font-bold px-1.5 py-0.5 bg-white text-[#4a6658] outline-none rounded-sm w-24" maxLength={18} />
                                        <button onClick={saveNewAlias} className="text-green-700 p-0.5"><Check size={13} /></button>
                                        <button onClick={() => setIsEditingAlias(false)} className="text-red-600 p-0.5"><X size={13} /></button>
                                    </div>
                                ) : (
                                    <span className="text-[10px] sm:text-[11px] font-medium text-[#4a6658] flex items-center gap-1">
                                        ¡Hola, <span className="font-bold underline cursor-pointer" onClick={() => { setIsEditingAlias(true); setNewAliasInput(user.user_metadata?.alias || ''); setNewAvatarInput(user.user_metadata?.avatar_emoji || '☕'); }}>
                                            {user.user_metadata?.avatar_emoji || '☕'} {user.user_metadata?.alias || 'Jugador'}
                                        </span>!
                                        <button onClick={() => { setIsEditingAlias(true); setNewAliasInput(user.user_metadata?.alias || ''); setNewAvatarInput(user.user_metadata?.avatar_emoji || '☕'); }} className="text-[#4a6658]/60 p-0.5"><Pencil size={10} /></button>
                                    </span>
                                )}
                                {isUserAdmin && <button onClick={() => setActiveTab('admin')} className="text-[9px] font-black bg-amber-100 border border-amber-300 text-amber-800 px-1.5 py-0.5 rounded-md shadow-sm animate-pulse">Config 🛠️</button>}
                            </div>
                        )}
                    </div>
                </div>
                <button onClick={() => supabase.auth.signOut()} className="text-[#4a6658] p-2 hover:bg-[#4a6658]/10 rounded-lg"><LogOut size={18} /></button>
            </div>

            <main className="p-4 max-w-4xl mx-auto space-y-6">
                {/* LULO FACTS */}
                {(activeTab === 'groups' || activeTab === 'matches') && currentFact && (
                    <div className="bg-white rounded-3xl p-5 border border-[#4a6658]/10 shadow-sm max-w-2xl mx-auto relative overflow-hidden">
                        <div className="absolute -right-6 -bottom-6 text-[#4a6658]/5 pointer-events-none transform -rotate-12"><Coffee size={140} /></div>
                        <div className="flex items-start justify-between gap-4 border-b border-[#efebdc] pb-2 mb-3">
                            <div className="flex items-center gap-2 text-[#4a6658]"><Sparkles size={16} /><span className="text-xs font-black uppercase tracking-widest font-mono">Café & Mística Mundialista</span></div>
                            <button onClick={rotateFact} className="text-[#4a6658]/60 p-1 flex items-center gap-1 text-xs font-bold font-mono"><RefreshCw size={14} /><span>Otra nota</span></button>
                        </div>
                        <h4 className="font-black text-[#4a6658] text-base mb-1.5 tracking-tight">{currentFact.title}</h4>
                        <p className="text-sm text-[#23332a]/90 leading-relaxed font-medium italic">“{currentFact.story}”</p>
                    </div>
                )}

                {/* TAB GRUPOS */}
                {activeTab === 'groups' && (
                    <div className="space-y-6">
                        <div className="text-center md:text-left">
                            <h2 className="text-xl font-bold text-[#4a6658]">Grupos Oficiales 2026</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {WORLD_CUP_GROUPS.map((group) => (
                                <div key={group.name} className="bg-white rounded-2xl p-4 border border-[#4a6658]/10 shadow-sm flex flex-col justify-between overflow-hidden">
                                    <div className="overflow-x-auto no-scrollbar">
                                        <h3 className="font-black text-base text-[#4a6658] border-b border-[#efebdc] pb-2 mb-3 flex justify-between items-center">{group.name}</h3>
                                        <table className="w-full table-auto text-center text-xs sm:text-sm">
                                            <thead>
                                                <tr className="text-[#4a6658] font-bold border-b border-gray-100">
                                                    <th className="text-left pb-2 font-bold w-1/2">Club</th>
                                                    <th className="pb-2 font-bold px-1">PJ</th>
                                                    <th className="pb-2 font-bold px-1">Pts</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50">
                                                {groupStandings[group.name]?.map((team, idx) => (
                                                    <tr key={team.name} className={`font-semibold ${idx < 2 ? 'border-l-4 border-[#4a6658]' : ''}`}>
                                                        <td className="text-left py-2 flex items-center gap-1.5 font-bold text-[#4a6658] pl-1 truncate max-w-[140px]">
                                                            {renderFlag(team.name)}<span>{team.name}</span>
                                                        </td>
                                                        <td className="py-2 text-gray-500">{team.j}</td>
                                                        <td className="py-2 font-black text-[#4a6658] text-sm">{team.pts}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    <button onClick={() => setExpandedGroup(expandedGroup === group.name ? null : group.name)} className="w-full mt-3 py-2 bg-[#4a6658]/10 text-[#4a6658] text-xs font-bold rounded-xl flex items-center justify-center gap-1.5">{expandedGroup === group.name ? <ChevronUp size={14} /> : <ChevronDown size={14} />}Marcadores</button>
                                    {expandedGroup === group.name && (
                                        <div className="mt-3 pt-3 border-t border-[#efebdc] space-y-2">
                                            {getGroupMatches(group.name).map(m => (
                                                <div key={m.id} className="bg-[#4a6658]/5 p-2 rounded-xl flex items-center justify-between text-[11px] font-semibold">
                                                    <div className="w-2/5 text-right font-black truncate">{m.team_a}</div>
                                                    <div className="px-2 py-0.5 bg-white rounded-md font-black text-[#4a6658]">{m.status === 'final' ? `${m.score_a} - ${m.score_b}` : 'vs'}</div>
                                                    <div className="w-2/5 text-left font-black truncate">{m.team_b}</div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* TAB PRONÓSTICOS */}
                {activeTab === 'matches' && (
                    <div className="space-y-4 max-w-2xl mx-auto">
                        {!isActivePlayer && !isUserAdmin && (
                            <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
                                <div className="flex items-start gap-3 text-amber-950 text-xs sm:text-sm">
                                    <Ticket className="text-amber-700 shrink-0 mt-0.5" size={22} />
                                    <div><span className="font-black block text-sm mb-0.5">¡Tu prode está pausado! ☕</span> Escaneá tu QR o ingresá el código físico del barista.</div>
                                </div>
                                <div className="flex items-center gap-1.5 w-full md:w-auto shrink-0 border-t border-amber-200/60 pt-3 md:pt-0 md:border-t-0">
                                    <input type="text" placeholder="Ej: LULO-ABC1" value={manualCodeInput} onChange={(e) => setManualCodeInput(e.target.value)} className="w-full md:w-32 bg-white border border-amber-300 text-amber-950 font-black rounded-xl px-3 py-2 text-xs uppercase outline-none" />
                                    <button onClick={handleManualRedeem} className="bg-amber-700 text-white font-black text-xs px-4 py-2 rounded-xl">Activar</button>
                                </div>
                            </div>
                        )}

                        <div className="flex flex-col gap-2 mb-2">
                            <h2 className="text-xl font-bold text-[#4a6658]">Mis Pronósticos</h2>
                            <div className="flex gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
                                {['grupos', '16avos', 'octavos', 'cuartos', 'semis', 'final'].filter(p => p !== 'grupos' || !APP_CONFIG.hideGroupsTab).map(phase => (
                                    <button key={phase} onClick={() => setSelectedPhase(phase)} className={`px-4 py-2 rounded-full text-xs font-bold uppercase border tracking-wider transition-all shrink-0 ${selectedPhase === phase ? 'bg-[#4a6658] text-white' : 'bg-white text-[#4a6658]/70 border-[#4a6658]/20'}`}>{phase}</button>
                                ))}
                            </div>
                        </div>

                        {filteredMatches.length === 0 ? (
                            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-[#4a6658]/30 text-[#4a6658]/60"><Calendar className="mx-auto mb-2 opacity-40" size={32} /><p className="font-medium">No hay partidos para esta fase.</p></div>
                        ) : (
                            filteredMatches.map(match => {
                                const isTimeLocked = isMatchLocked(match);
                                const isCoffeeLocked = !isActivePlayer && !isUserAdmin && !isTestingMode;
                                const isLocked = isTimeLocked || isCoffeeLocked;

                                const dynTeamA = getDynamicTeam(match.id, 'a');
                                const dynTeamB = getDynamicTeam(match.id, 'b');

                                return (
                                    <div key={match.id} className={`bg-white rounded-2xl shadow-sm border overflow-hidden flex flex-col transition-opacity ${isLocked ? 'opacity-70' : 'border-[#4a6658]/10'}`}>
                                        <div className="bg-[#efebdc]/30 px-4 py-2 border-b border-[#4a6658]/5 flex flex-wrap justify-between items-center text-[11px] font-bold text-[#4a6658] gap-1">
                                            <span className="capitalize">{formatMatchDate(match.match_date)}</span>
                                            {match.stadium && <span className="flex items-center gap-0.5 text-[#4a6658]/60"><MapPin size={10} /> {match.stadium} ({match.city})</span>}
                                        </div>

                                        <div className="p-4 flex items-center justify-between gap-2">
                                            <div className="flex-1 flex flex-col justify-center items-end text-right min-w-0">
                                                <div className="flex items-center justify-end gap-1.5 w-full">
                                                    {isTimeLocked && match.status !== 'final' && (
                                                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" title="Partido en juego o por empezar"></span>
                                                    )}
                                                    <span className="font-black text-[#4a6658] text-xs sm:text-sm truncate">{parseTeam(dynTeamA).name}</span>
                                                    {renderFlag(parseTeam(dynTeamA).name)}
                                                </div>
                                                {parseTeam(dynTeamA).detail && (
                                                    <span className="text-[9px] text-[#4a6658]/70 mt-0.5 max-w-full truncate pr-6">{parseTeam(dynTeamA).detail}</span>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-1 shrink-0">
                                                <input type="number" min="0" disabled={isLocked} value={predictions[match.id]?.pred_a ?? ''} onChange={(e) => handlePredictionChange(match.id, 'pred_a', e.target.value)} className="w-10 h-10 border rounded-xl text-center font-black text-base bg-[#4a6658]/5 text-[#4a6658]" />
                                                <span className="text-gray-300 font-bold">-</span>
                                                <input type="number" min="0" disabled={isLocked} value={predictions[match.id]?.pred_b ?? ''} onChange={(e) => handlePredictionChange(match.id, 'pred_b', e.target.value)} className="w-10 h-10 border rounded-xl text-center font-black text-base bg-[#4a6658]/5 text-[#4a6658]" />
                                            </div>

                                            <div className="flex-1 flex flex-col justify-center items-start text-left min-w-0">
                                                <div className="flex items-center justify-start gap-1.5 w-full">
                                                    {renderFlag(parseTeam(dynTeamB).name)}
                                                    <span className="font-black text-[#4a6658] text-xs sm:text-sm truncate">{parseTeam(dynTeamB).name}</span>
                                                </div>
                                                {parseTeam(dynTeamB).detail && (
                                                    <span className="text-[9px] text-[#4a6658]/70 mt-0.5 max-w-full truncate pl-6">{parseTeam(dynTeamB).detail}</span>
                                                )}
                                            </div>

                                            {isLocked ? (
                                                <div className="p-2 bg-gray-200 text-gray-400 rounded-xl shrink-0"><Lock size={14} /></div>
                                            ) : (
                                                <button onClick={() => savePrediction(match.id)} className="p-2 bg-[#4a6658] text-white rounded-xl shrink-0"><Save size={14} /></button>
                                            )}
                                        </div>

                                        {/* SELECCIÓN DE PENALES (SOLO PLAYOFFS Y EMPATE) */}
                                        {match.id >= 386 && predictions[match.id]?.pred_a !== undefined && predictions[match.id]?.pred_a === predictions[match.id]?.pred_b && (
                                            <div className="bg-amber-50 px-4 py-3 border-t border-amber-100 flex flex-col gap-2">
                                                <span className="text-[10px] font-bold text-amber-900 text-center uppercase tracking-wider">Desempate por Penales</span>
                                                <div className="flex justify-center gap-4">
                                                    <label className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border cursor-pointer transition-all ${predictions[match.id]?.pred_penalties_winner === 'a' ? 'bg-amber-500 text-white border-amber-600 shadow-sm' : 'bg-white text-gray-600 border-gray-200 hover:bg-amber-100'}`}>
                                                        <input type="radio" name={`penalties_${match.id}`} value="a" disabled={isLocked} checked={predictions[match.id]?.pred_penalties_winner === 'a'} onChange={(e) => handlePredictionChange(match.id, 'pred_penalties_winner', e.target.value)} className="hidden" />
                                                        <span className="text-xs font-bold truncate max-w-[100px]">{parseTeam(dynTeamA).name || 'Equipo A'}</span>
                                                    </label>
                                                    <label className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border cursor-pointer transition-all ${predictions[match.id]?.pred_penalties_winner === 'b' ? 'bg-amber-500 text-white border-amber-600 shadow-sm' : 'bg-white text-gray-600 border-gray-200 hover:bg-amber-100'}`}>
                                                        <input type="radio" name={`penalties_${match.id}`} value="b" disabled={isLocked} checked={predictions[match.id]?.pred_penalties_winner === 'b'} onChange={(e) => handlePredictionChange(match.id, 'pred_penalties_winner', e.target.value)} className="hidden" />
                                                        <span className="text-xs font-bold truncate max-w-[100px]">{parseTeam(dynTeamB).name || 'Equipo B'}</span>
                                                    </label>
                                                </div>
                                            </div>
                                        )}

                                        {/* ACCIÓN BAR INTERNO */}
                                        <div className="bg-gray-50 border-t border-gray-100 px-4 py-2 flex gap-4 justify-start">
                                            <button onClick={() => setOpenPanel({ type: 'preview', match })} className="text-[#4a6658] hover:text-[#385044] text-xs font-bold font-mono flex items-center gap-1 transition-colors">
                                                <BarChart2 size={13} />
                                                <span>La Previa</span>
                                            </button>
                                            <button onClick={() => setOpenPanel({ type: 'var', match })} className="text-[#4a6658] hover:text-[#385044] text-xs font-bold font-mono flex items-center gap-1 transition-colors">
                                                <MessageSquare size={13} />
                                                <span>El VAR (Chat)</span>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}

                {/* TAB ENCUESTAS */}
                {activeTab === 'polls' && (
                    <div className="space-y-6 max-w-2xl mx-auto">
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-[#4a6658]">
                                <Sparkles size={16} className="text-amber-500" />
                                <h2 className="text-base font-black uppercase tracking-wider font-mono">🔥 Encuestas de la Fecha</h2>
                            </div>

                            {displayedActive.length === 0 ? (
                                <p className="text-center py-6 bg-white border border-dashed rounded-xl text-xs text-gray-400 font-medium italic">No hay preguntas abiertas hoy. ¡Volvé más tarde! ☕</p>
                            ) : (
                                displayedActive.map(poll => {
                                    const hasVoted = myVotes[poll.id] !== undefined;
                                    const userSelection = myVotes[poll.id];
                                    const isLocked = !isActivePlayer && !isUserAdmin && !isTestingMode;
                                    const totalVotes = Number(poll.total_votes || 0);

                                    return (
                                        <div key={poll.id} className="bg-white rounded-2xl p-4 shadow-sm border border-[#4a6658]/10 space-y-3">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <h3 className="font-black text-sm sm:text-base text-[#4a6658] tracking-tight leading-snug">{poll.question}</h3>
                                                    <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#4a6658]/55">
                                                        {hasVoted ? 'Resultados en vivo' : 'Resultados visibles antes de votar'}
                                                    </p>
                                                </div>
                                                <div className="shrink-0 text-right">
                                                    <div className="text-[9px] font-black uppercase tracking-wider text-gray-400">Votos</div>
                                                    <div className="text-base font-black text-[#4a6658] leading-none">{totalVotes}</div>
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                {poll.options?.map((option, idx) => {
                                                    const optVotes = poll.votes_distribution?.[idx] || 0;
                                                    const pct = totalVotes > 0 ? Math.round((optVotes / totalVotes) * 100) : 0;
                                                    const isSelected = userSelection === idx;

                                                    return (
                                                        <PollOptionBar
                                                            key={idx}
                                                            option={option}
                                                            index={idx}
                                                            percent={pct}
                                                            votes={optVotes}
                                                            hasVoted={hasVoted}
                                                            isSelected={isSelected}
                                                            isLocked={isLocked}
                                                            onVote={(selectedIndex) => handleVote(poll.id, selectedIndex)}
                                                        />
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* HISTORIAL CERRADAS (CAPACIDAD TOTAL COMBINADA HASTA 10) */}
                        {displayedClosed.length > 0 && (
                            <div className="space-y-4 pt-4 border-t border-[#4a6658]/10">
                                <div className="flex items-center gap-2 text-gray-400">
                                    <Lock size={14} />
                                    <h2 className="text-xs font-black uppercase tracking-wider font-mono">📚 Resultados de Fechas Anteriores</h2>
                                </div>

                                {displayedClosed.map(poll => {
                                    const userSelection = myVotes[poll.id];
                                    const totalVotes = Number(poll.total_votes || 0);

                                    return (
                                        <div key={poll.id} className="bg-gray-50/70 rounded-2xl p-4 border border-gray-100 space-y-3 opacity-80">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <h4 className="font-black text-xs sm:text-sm text-gray-600 tracking-tight leading-snug">{poll.question}</h4>
                                                    <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">Encuesta cerrada</p>
                                                </div>
                                                <div className="shrink-0 text-right">
                                                    <div className="text-[9px] font-black uppercase tracking-wider text-gray-400">Votos</div>
                                                    <div className="text-sm font-black text-[#4a6658] leading-none">{totalVotes}</div>
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                {poll.options?.map((option, idx) => {
                                                    const optVotes = poll.votes_distribution?.[idx] || 0;
                                                    const pct = totalVotes > 0 ? Math.round((optVotes / totalVotes) * 100) : 0;

                                                    return (
                                                        <PollOptionBar
                                                            key={idx}
                                                            option={option}
                                                            index={idx}
                                                            percent={pct}
                                                            votes={optVotes}
                                                            hasVoted={true}
                                                            isSelected={userSelection === idx}
                                                            isLocked={true}
                                                            onVote={null}
                                                            closed
                                                        />
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* TAB RANKING */}
                {activeTab === 'bracket' && (
                    <div className="space-y-4 max-w-5xl mx-auto pb-10">
                        <div className="flex justify-between items-center px-4">
                            <h2 className="text-xl font-bold text-[#4a6658]">Ronda Final</h2>
                        </div>
                        <TournamentBracket matches={matches.filter(m => m.id >= 386)} getDynamicTeam={getDynamicTeam} />
                    </div>
                )}

                {activeTab === 'ranking' && (
                    <div className="space-y-4 max-w-2xl mx-auto">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold text-[#4a6658]">Tabla de Posiciones</h2>
                            {/* Botón deshabilitado por tema de URL de tenant
                            <button onClick={handleShareRanking} className="flex items-center gap-1 text-xs font-bold bg-[#4a6658]/10 text-[#4a6658] px-3 py-1.5 rounded-full hover:bg-[#4a6658]/20 transition-colors">
                                <Share2 size={14} /> Presumir
                            </button>
                            */}
                        </div>
                        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-[#4a6658]/10">
                            <table className="w-full text-left">
                                <tbody className="divide-y divide-[#4a6658]/10">
                                    {ranking.map((userRow, index) => (
                                        <tr key={userRow.user_id} className="hover:bg-[#4a6658]/5">
                                            <td className="p-4 text-center font-bold text-[#4a6658]">{index + 1}</td>
                                            <td className="p-4 font-bold text-[#4a6658] flex items-center gap-1">
                                                {userRow.avatar_emoji} {userRow.display_name}
                                                {userRow.has_streak && (
                                                    <span className="text-red-500 inline-block animate-bounce" style={{ animationDuration: '2s' }} title="¡Racha ganadora! 🔥">🔥</span>
                                                )}
                                            </td>
                                            <td className="p-4 text-center font-black text-lg text-[#4a6658]">{userRow.total_points}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* TAB PREMIOS */}
                {activeTab === 'prizes' && (
                    <div className="mx-auto max-w-4xl space-y-6 px-2 pb-10">
                        <Prizes />
                        <section className="overflow-hidden rounded-[2rem] border border-[#4a6658]/10 bg-white p-5 shadow-[0_16px_40px_rgba(35,51,42,0.06)]">
                            <div className="flex flex-col gap-2 border-b border-[#efebdc] pb-4 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <span className="inline-flex items-center gap-2 rounded-full bg-[#4a6658]/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.25em] text-[#4a6658]">
                                        <BarChart2 size={12} />
                                        Reglamento
                                    </span>
                                    <h3 className="mt-2 text-2xl font-black text-[#23332a]">Lineamientos del PRODE</h3>
                                </div>
                            </div>

                            <ol className="mt-5 space-y-4">
                                <li className="flex gap-3 rounded-2xl bg-[#f9f5ea] p-4">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#23332a] text-xs font-black text-white">1</span>
                                    <p className="text-sm leading-relaxed text-[#314439]">
                                        Para participar andá a Lulo, tomate un cafecito, pedi tu código de activación y empezá a jugar!!!
                                    </p>
                                </li>
                                <li className="flex gap-3 rounded-2xl bg-[#f9f5ea] p-4">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#23332a] text-xs font-black text-white">2</span>
                                    <div className="space-y-2">
                                        <p className="text-sm font-bold text-[#314439]">Puntuación:</p>
                                        <ul className="space-y-1 text-sm leading-relaxed text-[#314439]">
                                            <li><span className="font-bold">Resultado acertado:</span> 3 puntos</li>
                                            <li><span className="font-bold">Acertaste cantidad de goles por equipo?:</span> 2 puntos extra</li>
                                            <li><span className="font-bold">Acertaste al ganador por penales (solo empates en fase final):</span> 2 puntos extra</li>
                                            <li><span className="font-bold">No acertaste?:</span> Naranja, cerapio, ninovimo :)</li>
                                            <li><span className="font-bold">Acertaste al campeón del mundo:</span> 10 puntos extra</li>
                                        </ul>
                                    </div>
                                </li>
                                <li className="flex gap-3 rounded-2xl bg-[#f9f5ea] p-4">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#23332a] text-xs font-black text-white">3</span>
                                    <p className="text-sm leading-relaxed text-[#314439]">
                                        En la pagina de ranking verás como vas posicionado, cuantos mas resultados apuestes mas posibilidades tenés.
                                    </p>
                                </li>
                                <li className="flex gap-3 rounded-2xl bg-[#f9f5ea] p-4">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#23332a] text-xs font-black text-white">4</span>
                                    <p className="text-sm leading-relaxed text-[#314439]">
                                        Tenés tiempo para ingresar un resultado en el PRODE hasta 5 minutos antes del encuentro
                                    </p>
                                </li>
                                <li className="flex gap-3 rounded-2xl bg-[#f9f5ea] p-4">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#23332a] text-xs font-black text-white">5</span>
                                    <p className="text-sm leading-relaxed text-[#314439]">
                                        Cuando termine el mundial se verifica el ranking y según el orden se dan los premios
                                    </p>
                                </li>
                                <li className="flex gap-3 rounded-2xl bg-[#f9f5ea] p-4">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#23332a] text-xs font-black text-white">6</span>
                                    <p className="text-sm leading-relaxed text-[#314439]">
                                        En caso de empate en el ranking se determinan los premios por sorteo (si hay mas de 1 primero se reparten el 1er y 2do premio y asi sucesivamente.
                                    </p>
                                </li>
                                <li className="flex gap-3 rounded-2xl bg-[#f9f5ea] p-4">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#23332a] text-xs font-black text-white">7</span>
                                    <p className="text-sm leading-relaxed text-[#314439]">
                                        Cualquier duda, te vas a Lulo, tomas un cafecito y Feche te la resuelve
                                    </p>
                                </li>
                            </ol>
                        </section>
                    </div>
                )}

                {/* TAB ADMIN */}
                {activeTab === 'admin' && isUserAdmin && (
                    <div className="space-y-6 max-w-2xl mx-auto pb-12">
                        <div className="p-4 bg-red-50 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4 border border-red-100">
                            <div className="flex flex-col">
                                <span className="text-xs font-black text-red-800 uppercase tracking-wider">Panel de Control Crítico</span>
                                <span className="text-[10px] text-red-600 font-bold">Modificaciones en caliente de base de datos</span>
                            </div>
                            <div className="flex flex-col gap-2 w-full sm:w-auto">
                                <button onClick={autoArmarLlaves} className="flex items-center justify-center gap-2 text-xs font-bold text-white bg-red-600 px-3 py-1.5 rounded-xl border border-red-700 shadow-sm transition-all hover:bg-red-700">
                                    <span>Armar Llaves (16avos)</span>
                                </button>
                                <button onClick={() => setIsTestingMode(!isTestingMode)} className="flex items-center justify-center gap-2 text-xs font-bold text-red-700 bg-white px-3 py-1.5 rounded-xl border border-red-200 shadow-sm transition-all">
                                    {isTestingMode ? <ToggleRight size={22} className="text-green-600" /> : <ToggleLeft size={22} className="text-gray-400" />} <span>Forzar Prode Abierto</span>
                                </button>
                            </div>
                        </div>

                        {/* CREAR ENCUESTA */}
                        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                            <div className="flex items-center gap-2 text-[#4a6658] border-b border-gray-100 pb-2">
                                <CheckSquare size={16} />
                                <h3 className="font-black text-xs uppercase tracking-wider">Lanzar Nueva Encuesta</h3>
                            </div>
                            <form onSubmit={handleCreatePoll} className="space-y-3">
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide block mb-1">Pregunta del Muro</label>
                                    <input type="text" placeholder="Ej: ¿Quién se lleva el MVP de la Fecha?" value={pollQuestion} onChange={(e) => setPollQuestion(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium outline-none focus:border-[#4a6658] text-gray-900" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide block mb-1">Opciones (Separalas usando comas)</label>
                                    <input type="text" placeholder="Ej: Espresso, Filtrado, Cold Brew, Latte" value={pollOptionsInput} onChange={(e) => setPollOptionsInput(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium outline-none focus:border-[#4a6658] text-gray-900" />
                                </div>
                                <button type="submit" className="w-full bg-[#4a6658] text-white font-black text-xs py-2.5 rounded-xl hover:bg-[#385044] transition-colors shadow-sm">Publicar Encuesta de la Comunidad</button>
                            </form>
                        </div>

                        {/* CONTROL Y ELIMINACIÓN DE ENCUESTAS */}
                        {polls.length > 0 && (
                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-3">
                                <div className="text-xs font-black text-red-800 uppercase tracking-wider flex items-center gap-1.5">
                                    <Trash2 size={13} />
                                    <span>Control & Purgado de Encuestas</span>
                                </div>
                                <div className="divide-y divide-gray-100">
                                    {polls.map(poll => {
                                        const isPollActive = new Date(poll.expires_at).getTime() >= new Date().getTime();
                                        return (
                                            <div key={poll.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-bold text-gray-800 truncate">“{poll.question}”</p>
                                                    <span className={`text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.2 rounded-md ${isPollActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-400'}`}>
                                                        {isPollActive ? 'Abierta' : 'Cerrada'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1.5 shrink-0">
                                                    {isPollActive && (
                                                        <button onClick={() => handleClosePoll(poll.id)} className="bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold px-2.5 py-1.5 rounded-lg border border-gray-200 transition-colors text-[10px]">
                                                            Cerrar 🔒
                                                        </button>
                                                    )}
                                                    <button onClick={() => handleDeletePoll(poll.id)} className="bg-red-50 hover:bg-red-100 text-red-700 font-black px-2.5 py-1.5 rounded-lg border border-red-200/50 flex items-center gap-1 text-[10px] uppercase transition-colors">
                                                        <Trash2 size={11} />
                                                        <span>Eliminar</span>
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* CARGAR GOLES */}
                        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                                <div className="flex items-center gap-2 text-red-800">
                                    <Trophy size={16} />
                                    <h3 className="font-black text-xs uppercase tracking-wider">Cargar Resultados Reales</h3>
                                </div>
                                <div className="flex gap-1 overflow-x-auto no-scrollbar max-w-full">
                                    {['grupos', '16avos', 'octavos', 'cuartos', 'semis', 'final'].map(phase => (
                                        <button key={phase} type="button" onClick={() => setSelectedPhase(phase)} className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase border tracking-wider transition-all shrink-0 ${selectedPhase === phase ? 'bg-red-600 text-white border-red-600' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>{phase}</button>
                                    ))}
                                </div>
                            </div>

                            {filteredMatches.length === 0 ? (
                                <p className="text-center py-6 text-xs text-gray-400 font-medium italic">No hay partidos agendados en la fase de {selectedPhase}.</p>
                            ) : (
                                <div className="space-y-3">
                                    {filteredMatches.map(match => {
                                        const dynTeamA = getDynamicTeam(match.id, 'a');
                                        const dynTeamB = getDynamicTeam(match.id, 'b');
                                        return (
                                        <div key={match.id} className={`p-3 rounded-xl border flex flex-col gap-3 ${match.status === 'final' ? 'bg-green-50/30 border-green-200/50' : 'bg-gray-50/50 border-gray-100'}`}>
                                            <div className="flex flex-row items-center justify-between gap-2 w-full">
                                                <div className="flex-1 flex items-center justify-end gap-1.5 min-w-0">
                                                    <span className="font-bold text-[10px] sm:text-xs text-gray-700 truncate">{parseTeam(dynTeamA).name}</span>
                                                    {renderFlag(parseTeam(dynTeamA).name)}
                                                </div>

                                                <div className="flex items-center gap-1 shrink-0">
                                                    <input type="number" min="0" placeholder="0" value={adminScores[match.id]?.score_a ?? ''} onChange={(e) => handleAdminScoreChange(match.id, 'score_a', e.target.value)} className="w-8 h-8 sm:w-10 sm:h-10 border rounded-xl text-center font-black text-sm sm:text-base bg-white text-red-700 outline-none focus:border-red-500 p-0" />
                                                    <span className="text-gray-300 font-bold">-</span>
                                                    <input type="number" min="0" placeholder="0" value={adminScores[match.id]?.score_b ?? ''} onChange={(e) => handleAdminScoreChange(match.id, 'score_b', e.target.value)} className="w-8 h-8 sm:w-10 sm:h-10 border rounded-xl text-center font-black text-sm sm:text-base bg-white text-red-700 outline-none focus:border-red-500 p-0" />
                                                </div>

                                                <div className="flex-1 flex items-center justify-start gap-1.5 min-w-0">
                                                    {renderFlag(parseTeam(dynTeamB).name)}
                                                    <span className="font-bold text-[10px] sm:text-xs text-gray-700 truncate">{parseTeam(dynTeamB).name}</span>
                                                </div>

                                                <div className="flex items-center gap-1 shrink-0 ml-1">
                                                    <button onClick={() => saveOfficialScore(match.id)} className="bg-red-600 hover:bg-red-700 text-white font-black text-xs px-3 py-2 rounded-xl shadow-sm flex items-center gap-1 transition-colors"><Save size={12} /><span>Cargar</span></button>
                                                    {match.status === 'final' && (
                                                        <button onClick={() => resetOfficialScore(match.id)} className="p-2 bg-gray-200 hover:bg-gray-300 text-gray-500 rounded-xl transition-colors" title="Volver a pendiente"><RotateCcw size={12} /></button>
                                                    )}
                                                </div>
                                            </div>

                                            {/* ADMIN - PENALES */}
                                            {match.id >= 386 && adminScores[match.id]?.score_a !== undefined && adminScores[match.id]?.score_a !== '' && adminScores[match.id]?.score_a === adminScores[match.id]?.score_b && (
                                                <div className="bg-white px-4 py-2 border rounded-xl flex flex-col gap-2">
                                                    <span className="text-[10px] font-bold text-gray-500 text-center uppercase tracking-wider">Ganador por Penales</span>
                                                    <div className="flex justify-center gap-4">
                                                        <label className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border cursor-pointer transition-all ${adminScores[match.id]?.penalties_winner === 'a' ? 'bg-red-500 text-white border-red-600' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                                                            <input type="radio" name={`admin_penalties_${match.id}`} value="a" checked={adminScores[match.id]?.penalties_winner === 'a'} onChange={(e) => handleAdminScoreChange(match.id, 'penalties_winner', e.target.value)} className="hidden" />
                                                            <span className="text-xs font-bold truncate max-w-[100px]">{parseTeam(dynTeamA).name || 'Equipo A'}</span>
                                                        </label>
                                                        <label className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border cursor-pointer transition-all ${adminScores[match.id]?.penalties_winner === 'b' ? 'bg-red-500 text-white border-red-600' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                                                            <input type="radio" name={`admin_penalties_${match.id}`} value="b" checked={adminScores[match.id]?.penalties_winner === 'b'} onChange={(e) => handleAdminScoreChange(match.id, 'penalties_winner', e.target.value)} className="hidden" />
                                                            <span className="text-xs font-bold truncate max-w-[100px]">{parseTeam(dynTeamB).name || 'Equipo B'}</span>
                                                        </label>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )})}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>

            {/* AVISO INSTALACIÓN iOS */}
            <IosInstallPrompt />

            <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#4a6658]/20 flex justify-around p-3 pb-6 z-40 shadow-lg">
                <button onClick={() => setActiveTab('groups')} className={`flex flex-col items-center gap-1 ${activeTab === 'groups' ? 'text-[#4a6658]' : 'text-gray-400'}`}><LayoutGrid size={20} /><span className="text-[9px] sm:text-[10px] font-bold uppercase">Grupos</span></button>
                <button onClick={() => setActiveTab('bracket')} className={`flex flex-col items-center gap-1 ${activeTab === 'bracket' ? 'text-[#4a6658]' : 'text-gray-400'}`}><Trophy size={20} /><span className="text-[9px] sm:text-[10px] font-bold uppercase w-max">Ronda Final</span></button>
                <button onClick={() => setActiveTab('matches')} className={`flex flex-col items-center gap-1 ${activeTab === 'matches' ? 'text-[#4a6658]' : 'text-gray-400'}`}><List size={20} /><span className="text-[9px] sm:text-[10px] font-bold uppercase">Prode</span></button>
                <button onClick={() => setActiveTab('polls')} className={`flex flex-col items-center gap-1 ${activeTab === 'polls' ? 'text-[#4a6658]' : 'text-gray-400'}`}><CheckSquare size={20} /><span className="text-[9px] sm:text-[10px] font-bold uppercase">Muro</span></button>
                <button onClick={() => setActiveTab('ranking')} className={`flex flex-col items-center gap-1 ${activeTab === 'ranking' ? 'text-[#4a6658]' : 'text-gray-400'}`}><Award size={20} /><span className="text-[9px] sm:text-[10px] font-bold uppercase">Ranking</span></button>
                <button onClick={() => setActiveTab('prizes')} className={`flex flex-col items-center gap-1 ${activeTab === 'prizes' ? 'text-[#4a6658]' : 'text-gray-400'}`}><Ticket size={20} /><span className="text-[9px] sm:text-[10px] font-bold uppercase">Premios</span></button>
            </nav>

            {/* CAPA DE LOS PANELES DESLIZABLES (BOTTOM SHEETS EN MÓVIL, MODAL EN DESKTOP) */}
            {openPanel && (
                <div className="fixed inset-0 z-50 flex animate-fade-in p-0 sm:p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpenPanel(null)} />

                    <div className="bg-white w-full max-w-xl rounded-t-3xl sm:rounded-2xl shadow-2xl z-10 flex flex-col max-h-[85vh] sm:max-h-[90vh] relative animate-slide-up border-t sm:border border-[#4a6658]/10 mt-auto sm:m-auto">
                        <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto my-3 shrink-0 sm:hidden" />

                        <div className="px-5 pb-3 sm:pt-4 border-b border-gray-100 flex justify-between items-center shrink-0">
                            <div>
                                <h3 className="font-black text-base text-[#4a6658]">
                                    {openPanel.type === 'preview' ? '📊 La Previa del Prode Mundial' : '🔥 El VAR del Prode Mundial'}
                                </h3>
                                <p className="text-[11px] font-bold text-gray-400 font-mono">
                                    {parseTeam(openPanel.match.team_a).name} vs {parseTeam(openPanel.match.team_b).name}
                                </p>
                            </div>
                            <div className="flex gap-2">
                                {openPanel.type === 'preview' && (
                                    <button onClick={() => handleShareMatch(openPanel.match)} className="p-2 bg-green-50 text-green-700 rounded-full hover:bg-green-100 transition-colors" title="Compartir La Previa">
                                        <Share2 size={16} />
                                    </button>
                                )}
                                <button onClick={() => setOpenPanel(null)} className="p-2 bg-gray-100 text-gray-500 rounded-full hover:bg-gray-200 transition-colors">
                                    <X size={16} />
                                </button>
                            </div>
                        </div>

                        <div className="p-5 overflow-y-auto flex-1 text-sm no-scrollbar">
                            {loadingPanel ? (
                                <div className="text-center py-12 text-[#4a6658]/70 font-bold animate-pulse font-mono flex flex-col items-center gap-2">
                                    <Coffee className="animate-bounce" size={24} />
                                    <span>Moliendo la data del partido...</span>
                                </div>
                            ) : openPanel.type === 'preview' ? (
                                <div className="space-y-2.5 min-[400px]:space-y-4 font-medium text-gray-800 leading-snug min-[400px]:leading-relaxed">
                                    <div className="bg-[#4a6658]/5 border border-[#4a6658]/10 p-3 min-[400px]:p-4 rounded-2xl">
                                        <h4 className="text-[11px] min-[400px]:text-xs font-black uppercase text-[#4a6658] font-mono mb-0.5 min-[400px]:mb-1">Historial & Mística:</h4>
                                        <p className="text-[11px] min-[400px]:text-xs sm:text-sm font-medium">{previewData?.history_notes}</p>
                                    </div>
                                    <div className="bg-[#efebdc]/30 border border-[#efebdc] p-3 min-[400px]:p-4 rounded-2xl">
                                        <h4 className="text-[11px] min-[400px]:text-xs font-black uppercase text-[#4a6658] font-mono mb-0.5 min-[400px]:mb-1">El Jugador del Tostado (A seguir):</h4>
                                        <div className="text-[11px] min-[400px]:text-xs sm:text-sm font-bold text-[#23332a]">
                                            {(() => {
                                                let kp = previewData?.key_player;
                                                if (!kp) return null;

                                                if (typeof kp === 'string' && kp.trim().startsWith('{')) {
                                                    try { kp = JSON.parse(kp); } catch (e) { }
                                                }

                                                if (typeof kp === 'object' && kp !== null) {
                                                    const teams = [parseTeam(openPanel.match.team_a).name, parseTeam(openPanel.match.team_b).name];
                                                    const formatKey = (k) => {
                                                        const normalizedK = k.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                                                        const match = teams.find(t => {
                                                            const normalizedT = t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                                                            return normalizedT.includes(normalizedK) || normalizedK.includes(normalizedT);
                                                        });
                                                        return match || (k.charAt(0).toUpperCase() + k.slice(1));
                                                    };
                                                    return (
                                                        <div className="flex flex-col gap-2">
                                                            {Object.entries(kp).map(([key, value], idx) => (
                                                                <div key={idx}>
                                                                    <span className="text-[#4a6658] font-black">{formatKey(key)}:</span> {value}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    );
                                                }
                                                return kp;
                                            })()}
                                        </div>
                                    </div>
                                    <div className="bg-amber-50/50 border border-amber-200/60 p-3 min-[400px]:p-4 rounded-2xl flex items-start gap-2 text-amber-950">
                                        <Coffee className="text-amber-700 mt-0.5 shrink-0 w-3.5 h-3.5 min-[400px]:w-4 min-[400px]:h-4" />
                                        <div>
                                            <h4 className="text-[11px] min-[400px]:text-xs font-black uppercase text-amber-800 font-mono mb-0.5">
                                                {APP_CONFIG.tenant === 'tatetimundial' ? 'Consejo de la Seño:' : 'Nota del Barista:'}
                                            </h4>
                                            <p className="text-[11px] min-[400px]:text-xs italic font-semibold">
                                                {previewData?.tenant_tips?.[APP_CONFIG.tenant] || previewData?.barista_tip || (APP_CONFIG.tenant === 'tatetimundial' ? "Tené la mamadera calentita y lista para el partido. 🍼" : "Disfrutá este partidazo con un buen filtrado origen Colombia de la casa. ☕")}
                                            </p>
                                        </div>
                                    </div>
                                    {predictionStats && predictionStats.total > 0 && (
                                        <div className="bg-white border border-[#4a6658]/10 p-3 min-[400px]:p-4 rounded-2xl shadow-sm">
                                            <h4 className="text-[11px] min-[400px]:text-xs font-black uppercase text-[#4a6658] font-mono mb-1.5 min-[400px]:mb-2">Boca de Urna ({predictionStats.total} votos):</h4>
                                            <div className="flex w-full h-3 rounded-full overflow-hidden">
                                                <div style={{ width: `${predictionStats.a_pct}%` }} className="bg-green-500 transition-all duration-1000" title={`Local ${predictionStats.a_pct}%`}></div>
                                                <div style={{ width: `${predictionStats.draw_pct}%` }} className="bg-gray-300 transition-all duration-1000" title={`Empate ${predictionStats.draw_pct}%`}></div>
                                                <div style={{ width: `${predictionStats.b_pct}%` }} className="bg-blue-500 transition-all duration-1000" title={`Visitante ${predictionStats.b_pct}%`}></div>
                                            </div>
                                            <div className="flex justify-between mt-1 text-[10px] min-[400px]:text-[11px] font-bold text-gray-500">
                                                <span>{openPanel.match.team_a} {predictionStats.a_pct}%</span>
                                                <span>Empate {predictionStats.draw_pct}%</span>
                                                <span>{openPanel.match.team_b} {predictionStats.b_pct}%</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="flex flex-col h-full space-y-3">
                                    <div className="bg-amber-50 text-amber-900 px-3 py-1.5 rounded-xl text-[10px] sm:text-xs font-bold text-center border border-amber-200/40 shrink-0">
                                        💬 Muro abierto para debatir. Se leen los últimos comentarios en vivo.
                                    </div>
                                    <div className="space-y-3 flex-1 overflow-y-auto pr-1 min-h-[220px]">
                                        {chatMessages.length === 0 ? (
                                            <div className="text-center py-12 text-gray-400 text-xs font-medium italic">Silencio en la sala. ¡Tirá la primera polémica! ⚽</div>
                                        ) : (
                                            chatMessages.map((msg) => {
                                                const isMe = msg.user_id === user?.id;
                                                return (
                                                    <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                                        <span className="text-[10px] text-gray-400 font-bold mb-0.5 px-1">{msg.display_name}</span>
                                                        <div className={`px-3 py-2 rounded-2xl max-w-[85%] text-xs font-semibold shadow-sm break-words ${isMe ? 'bg-[#4a6658] text-white rounded-br-none' : 'bg-gray-100 text-[#23332a] rounded-bl-none'}`}>
                                                            {msg.message}
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        )}
                                        <div ref={chatEndRef} />
                                    </div>

                                    <form onSubmit={handleSendChatMessage} className="flex gap-2 pt-2 border-t border-gray-100 shrink-0">
                                        <input type="text" placeholder="Tirá tu comentario..." maxLength={100} value={newMessageInput} onChange={(e) => setNewMessageInput(e.target.value)} className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium outline-none focus:border-[#4a6658] text-gray-900" />
                                        <button type="submit" className="p-2 bg-[#4a6658] hover:bg-[#385044] text-white rounded-xl transition-colors shrink-0"><Send size={15} /></button>
                                    </form>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* TOAST NOTIFICATIONS */}
            {toastMsg && (
                <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-green-100 border border-green-300 text-green-900 px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 animate-slide-up font-black text-sm max-w-[90%] text-center">
                    {toastMsg}
                </div>
            )}
        </div>
    );
}
