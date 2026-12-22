import type { PaymentMethod } from '~/stores/booking-form'

interface CheckoutOptions {
  /** 訂單編號或後台的數字 ID */
  orderId: string
  itemDesc: string
  paymentMethod?: PaymentMethod
}

interface PaymentParams {
  merchantId: string
  tradeInfo: string
  tradeSha: string
  version: string
  apiUrl: string
}

/** 前往藍新付款頁；首次付款與重新付款共用 */
export function useNewebpayCheckout() {
  const { apiFetch } = useApiFetch()

  const isPaying = ref(false)
  const payError = ref('')

  /** 成功時會離開本站；失敗時把原因放進 payError 並回傳 false */
  async function checkout({ orderId, itemDesc, paymentMethod = 'credit_card' }: CheckoutOptions): Promise<boolean> {
    isPaying.value = true
    payError.value = ''

    try {
      // 金額由 server 依後台費用明細決定，這裡不傳
      const params = await apiFetch<PaymentParams>('/api/payment/create', {
        method: 'POST',
        body: { orderId, itemDesc, paymentMethod },
      })

      submitPaymentForm(params)
      return true
    }
    catch (err) {
      // 後端已寫好給客人看的原因；ofetch 的 message 含網址與狀態碼，不可直接顯示
      payError.value = (err as { data?: { message?: string } }).data?.message || '無法前往付款，請稍後再試'
      return false
    }
    finally {
      isPaying.value = false
    }
  }

  return { isPaying, payError, checkout }
}

/** 藍新只接受表單 POST，因此動態建立隱藏表單送出 */
function submitPaymentForm(params: PaymentParams) {
  const form = document.createElement('form')
  form.method = 'POST'
  form.action = params.apiUrl

  const fields: Record<string, string> = {
    MerchantID: params.merchantId,
    TradeInfo: params.tradeInfo,
    TradeSha: params.tradeSha,
    Version: params.version,
  }

  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value
    form.appendChild(input)
  }

  document.body.appendChild(form)
  form.submit()
}
