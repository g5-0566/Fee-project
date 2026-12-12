import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],

    // GitHub Pages serves this repository under its repository name. Keep the
    // existing local development URL base for the user's local setup.
    // Vercel serves the site from the domain root.
    base: process.env.GITHUB_PAGES === 'true' ? '/Fee-project/' : process.env.VERCEL ? '/' : '/feeProject/',

    server: {
        host: '127.0.0.1'
    }
});
