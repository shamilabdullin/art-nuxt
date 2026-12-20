// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/eslint'],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/styles/globals.scss'],
  routeRules: {
    '/about': { prerender: true },
    '/': { isr: 3600 },
    '/paintings/**': { isr: 3600 },
  },
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "~/assets/styles" as *;',
        },
      },
    },
  },
})
