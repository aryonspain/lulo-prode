/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                tenant: {
                    bg: 'var(--color-bg)',
                    text: 'var(--color-text)',
                    primary: 'var(--color-primary)',
                    accent: 'var(--color-accent)',
                    light: 'var(--color-light)',
                    buttonText: 'var(--color-button-text)'
                }
            }
        },
    },
    plugins: [],
}