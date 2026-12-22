/**
 * 返回上一頁；直接開啟（沒有上一頁）時改回首頁。
 *
 * 用在沒有底部導覽列、又能從多個地方進來的頁面，例如客服頁與常見問題。
 */
export function useGoBack() {
  const router = useRouter()

  function goBack() {
    if (window.history.state?.back) {
      router.back()
      return
    }
    router.push('/life')
  }

  return { goBack }
}
