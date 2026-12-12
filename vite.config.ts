import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { plannerAi } from './server/plannerAi.ts'
import { businessInterest } from './server/businessInterest.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'OPENAI_')
  return {
    plugins: [react(), plannerAi(env.OPENAI_API_KEY?.trim(), env.OPENAI_MODEL?.trim() || 'gpt-5-mini'), businessInterest()],
    server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.business-interest/**'] } },
  }
})
