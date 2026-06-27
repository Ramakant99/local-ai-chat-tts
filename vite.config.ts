import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load env variables based on the current mode. Load all variables prefixed with VITE_.
  const env = loadEnv(mode, process.cwd(), '');

  const llmTarget = env.VITE_LLM_API_URL || 'http://localhost:11434';
  const ttsTarget = env.VITE_TTS_API_URL || 'http://localhost:5005';

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: llmTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
        '/v1': {
          target: ttsTarget,
          changeOrigin: true,
        },
        '/audio': {
          target: ttsTarget,
          changeOrigin: true,
        },
        '/speech': {
          target: ttsTarget,
          changeOrigin: true,
        }
      }
    },
    preview: {
      proxy: {
        '/api': {
          target: llmTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
        '/v1': {
          target: ttsTarget,
          changeOrigin: true,
        },
        '/audio': {
          target: ttsTarget,
          changeOrigin: true,
        },
        '/speech': {
          target: ttsTarget,
          changeOrigin: true,
        }
      }
    }
  };
})
