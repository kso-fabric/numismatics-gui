import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '')
    return {
        plugins: [vue()],
        server: {
            proxy: {
                '/numismatics-api': {
                    target: env.NUMISMATICS_API_TARGET || 'http://localhost:8080',
                    changeOrigin: true
                },
                '/storage-api': {
                    target: env.STORAGE_API_TARGET || 'http://localhost:8081',
                    changeOrigin: true
                }
            }
        }
    }
})
