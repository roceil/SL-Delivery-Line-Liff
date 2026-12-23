import tailwindcss from '@tailwindcss/vite'
import { appDescription } from './app/constants/index'

// 需要用 https 通道開發時才設定（例如 lq-porter-dev.starlines.com.tw）；
// 沒設定就走 localhost，熱更新才連得到本機
const devTunnelHost = process.env.DEV_TUNNEL_HOST

export default defineNuxtConfig({
  devtools: { enabled: true },

  devServer: {
    port: 3003,
    host: ' ',
  },

  vite: {
    plugins: [
      tailwindcss(),
    ],
    server: devTunnelHost
      ? {
          allowedHosts: [devTunnelHost],
          hmr: {
            host: devTunnelHost,
            protocol: 'wss',
            clientPort: 443,
          },
        }
      : {},
  },

  modules: [
    '@nuxt/fonts',
    '@nuxtjs/color-mode',
    '@nuxt/icon',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    '@nuxt/eslint',
    '@nuxt/image',
  ],

  css: ['~/assets/css/main.css'],

  postcss: {
    plugins: {
      '@tailwindcss/postcss': {},
    },
  },

  app: {
    head: {
      // 圖示用官網的 Logo 做的；瀏覽器會把舊圖示記很久，換圖時把 v 加 1 才會重抓
      link: [
        { rel: 'icon', href: '/favicon.ico?v=2', sizes: '16x16 32x32 48x48' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png?v=2' },
      ],
      meta: [
        { name: 'description', content: appDescription },
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no, viewport-fit=cover',
        },
      ],
    },
  },

  icon: {
    mode: 'svg',
    clientBundle: {
      scan: true,
    },
  },

  colorMode: {
    classSuffix: '',
  },

  pinia: {
    storesDirs: ['./app/stores/**'],
  },

  fonts: {
    families: [
      {
        name: 'Noto Sans TC',
        provider: 'google',
        weights: [400, 500, 700],
      },
    ],
  },

  eslint: {
    config: {
      standalone: false,
    },
  },

  // 這裡的 process.env 只在建置時讀一次。Fly 建置時沒有機密（開機才從 Doppler 拿），
  // 所以每個值都要有預設的空字串：Nuxt 開機時才會用 NUXT_ 開頭的同名變數蓋掉
  // （例如 NUXT_LINE_CHANNEL_ACCESS_TOKEN → lineChannelAccessToken）。
  // 值是 undefined 的話這個設定會整個消失，開機時就沒辦法蓋。
  // 右邊的舊名稱（LINE_CHANNEL_ACCESS_TOKEN 等）是 Zeabur 建置時用的，Zeabur 收掉後可以拿掉
  runtimeConfig: {
    // Server-only (不會暴露到客戶端)
    lineChannelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN || '',
    lineChannelSecret: process.env.LINE_CHANNEL_SECRET || '',
    newebpayMerchantId: process.env.NEWEBPAY_MERCHANT_ID || '',
    newebpayHashKey: process.env.NEWEBPAY_HASH_KEY || '',
    newebpayHashIV: process.env.NEWEBPAY_HASH_IV || '',
    newebpayApiUrl: process.env.NEWEBPAY_API_URL || '',
    // 僅由 server/api 代理時使用，不可放進 public（會連同網址一起送到瀏覽器）
    // NUXT_PUBLIC_BACKSTATION_API_URL 為舊名稱，待部署環境改名後可移除
    backstationApiUrl: process.env.BACKSTATION_API_URL
      || process.env.NUXT_PUBLIC_BACKSTATION_API_URL
      || 'http://localhost:3001',
    // 內部服務共享金鑰，需與 Backstation 的 NUXT_INTERNAL_API_KEY 一致
    backstationApiKey: process.env.BACKSTATION_API_KEY || '',

    // Public (會暴露到客戶端)
    public: {
      liffId: process.env.NUXT_PUBLIC_LIFF_ID || '',
      appUrl: process.env.NUXT_PUBLIC_APP_URL || 'http://localhost:3000',
      // 本機假登入要扮演的 LINE 使用者 ID，只在 nuxt dev 有效（見 app/composables/useLiff.ts）
      devLineUserId: process.env.NUXT_PUBLIC_DEV_LINE_USER_ID || '',
    },
  },

  routeRules: {
    // LIFF 頁面不使用 SSR
    '/liff/**': { ssr: false },
    // Life 行李寄送頁面不使用 SSR
    '/life/**': { ssr: false },
  },

  compatibilityDate: '2025-08-01',
})
