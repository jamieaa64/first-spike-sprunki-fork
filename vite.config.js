import vue from '@vitejs/plugin-vue'

export default {
  plugins: [vue()],
  base: './',
  define: {
    'import.meta.env.VITE_SOURCE_REVISION': JSON.stringify(process.env.VERCEL_GIT_COMMIT_SHA || ''),
  },
}
