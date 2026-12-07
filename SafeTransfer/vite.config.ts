import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import path from 'path'

export default defineConfig(({ mode }) => {
    // Where `npm run dev` forwards /api. Defaults to the local API; set VITE_API_PROXY_TARGET in .env.local to use another one.
    const apiTarget = loadEnv(mode, process.cwd(), '').VITE_API_PROXY_TARGET || 'https://localhost:7244'

    return {
        plugins: [
            react(),
            babel({ presets: [reactCompilerPreset()] }),
            tailwindcss(),
        ],
        resolve: {
            alias: {
                '@': path.resolve(import.meta.dirname, './src'),
            },
        },
        server: {
            allowedHosts: ['.trycloudflare.com'],
            proxy: {
                '/api': {
                    target: apiTarget,
                    changeOrigin: true,
                    secure: false,
                },
            },
        },
    }
})
