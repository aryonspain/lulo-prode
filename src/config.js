export const TENANT = import.meta.env.VITE_APP_TENANT || 'lulo';

export const APP_CONFIG = {
    tenant: TENANT,
    name: TENANT === 'tatetimundial' ? 'TaTeTI Mundial' : 'Lulo Prode',
    logo: TENANT === 'tatetimundial' ? '/logotateti.png' : '/lulo-logo.jpg',
    requireQR: TENANT === 'lulo',
    forceProdeOpen: TENANT === 'tatetimundial',
    startPhase: TENANT === 'tatetimundial' ? '16avos' : 'grupos',
    hideGroupsTab: TENANT === 'tatetimundial',
    theme: TENANT === 'tatetimundial' ? {
        bg: '#fde047',        // yellow-400 (yellow background)
        text: '#172554',      // blue-950 (dark blue)
        primary: '#ef4444',   // red-500 (red)
        accent: '#22c55e',    // green-500 (green)
        light: '#fef9c3',     // yellow-100 (light yellow)
        buttonText: '#ffffff'
    } : {
        bg: '#FDFBF7',      
        text: '#1e2f25',    
        primary: '#4a6658', 
        accent: '#7ea090',  
        light: '#eef3f0',   
        buttonText: '#ffffff'
    }
};
