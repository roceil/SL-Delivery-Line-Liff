import type { Liff } from '@line/liff'

/**
 * 本機開發用的假 LIFF，讓網頁不必經過 LINE 就能處於「已登入」狀態。
 *
 * LINE 登入完一律導回 LINE Developers 上設定的 Endpoint URL，回不到 localhost，
 * 因此本機改用這個替身。只實作本專案有用到的方法；scanCodeV2 刻意不提供，
 * 掃描會照正常流程顯示「此裝置不支援掃描 QR Code」。
 *
 * 只能在 import.meta.dev 之下使用（見 useLiff），正式建置不會包含這段。
 */
export function createDevLiff(devLineUserId: string): Liff {
  const devLiff = {
    init: async () => {},
    isLoggedIn: () => true,
    isInClient: () => false,
    // 內容不重要：本機的後端不會拿去問 LINE，只檢查有沒有帶（見 server/utils/auth.ts）
    getAccessToken: () => 'dev-access-token',
    getProfile: async () => ({
      userId: devLineUserId,
      displayName: '本機測試客人',
    }),
    login: () => window.location.reload(),
    logout: () => {},
    closeWindow: () => console.warn('[dev-liff] closeWindow：本機沒有 LINE 視窗可關'),
  }

  return devLiff as unknown as Liff
}
