export default defineEventHandler(async (event) => {
  const voucherId = getRouterParam(event, 'voucherId')

  if (!voucherId) {
    throw createError({
      statusCode: 400,
      message: '缺少憑證號碼',
    })
  }

  // 先確認登入，避免未登入者拿這支來試憑證號碼
  await requireLineUserId(event)

  let found: { id: string }

  try {
    found = await backstationFetch<{ id: string }>(`/api/orders/by-voucher/${encodeURIComponent(voucherId)}`)
  }
  catch (error) {
    console.error('Failed to query order by voucher from Backstation:', error)

    throw toBackstationError(error, '查詢訂單失敗')
  }

  await requireOwnOrder(event, found.id)

  return { id: found.id }
})
