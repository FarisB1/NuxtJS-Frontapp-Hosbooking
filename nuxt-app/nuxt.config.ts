// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@pinia/nuxt', '@nuxtjs/tailwindcss'],
  css: ['~/assets/css/main.css'],
  routeRules: {
    '/payment': { ssr: false },
    '/payment/**': { ssr: false },
    '/paymentProcess/**': { ssr: false },
    '/saferPayProcess/**': { ssr: false },
  },
  app: {
    head: {
      title: 'HOS Self-Service Kiosk',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no' },
        { name: 'theme-color', content: '#f4f9ff' },
      ],
    },
  },
})
