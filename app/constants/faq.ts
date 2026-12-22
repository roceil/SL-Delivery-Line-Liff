import { CANCEL_BY, CANCEL_FEE_PERCENT, CHANGE_BY } from '#shared/utils/cancel-policy'
import { CONTACT } from './contact'

export interface FaqCategory {
  id: string
  question: string
  answer: { title: string, content: string }[]
}

/**
 * 常見問題，內容以官網為準（SL-Delivery-Frontend 的 app/constants/faq.ts）。
 *
 * 與官網不同之處：查詢、取消、領取的操作改成 LINE 裡的位置；
 * 方案價格由後台設定，這裡不寫金額，避免與實際收費不一致。
 */
export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: 'booking',
    question: '預約方式',
    answer: [
      { title: '線上預約', content: '建議最晚於使用日前一天 22:00 前完成線上預約，以確保物流車位並享有線上預約優惠。' },
      { title: '合作平台購買', content: '您也可以在 KKday、Klook、Trip.com 購買。抵達門市時，出示該 App 內的電子憑證 (QR Code) 即可快速核對。' },
      { title: '現場寄件', content: '現場依原價計費（無套票優惠），且需視當日貨量狀況而定，建議優先線上預約。' },
    ],
  },
  {
    id: 'delivery',
    question: '交件與取件',
    answer: [
      { title: '去程要在什麼時候交付行李？', content: '去程（碼頭門市 ➔ 民宿）：下船後請於 14:00 前將行李交至碼頭門市，行李將於 15:00 - 17:00 送達民宿。' },
      { title: '回程要在什麼時候交付行李？', content: '回程（民宿 ➔ 碼頭門市）：請於退房當日 11:00 前將行李交給民宿櫃檯，我們將運回門市。您登船前再回門市憑證取件。' },
      { title: '如何領取行李？', content: '領取時請出示電子憑證（QR Code），這是您領取行李的唯一憑證。位置在「我的訂單」→「出示憑證」。' },
    ],
  },
  {
    id: 'pricing',
    question: '計價方式',
    answer: [
      { title: '服務如何計價？', content: '依方案與行李件數計價，雙程包含來回兩次運送。各方案的價格請見「我要預約」頁面。' },
      { title: '攜帶專業裝備需要加價嗎？', content: '潛水箱、高爾夫球袋等專業裝備會於現場另外加收費用，詳情請洽客服。' },
    ],
  },
  {
    id: 'ferry',
    question: '船班/延誤/停航',
    answer: [
      { title: '船班延誤怎麼辦？', content: '若船班稍微延誤，請透過 LINE 告知客服，我們將為您調整取件排程。' },
      { title: '全面停航可以退款嗎？', content: '若因風浪過大導致船公司公告全面停航，訂單將主動辦理全額退款。' },
      { title: '部分停航可以取消預約嗎？', content: '若仍有交通船行駛但您決定不登島，請依一般取消規則辦理。' },
    ],
  },
  {
    id: 'luggage',
    question: '行李規格與禁運規則',
    answer: [
      { title: '哪些物品嚴禁夾帶？', content: '高壓氣體（卡式爐瓦斯罐、防狼噴霧、未洩壓的潛水氧氣瓶）、易燃物質（大瓶裝酒精、去漬油、打火機油、煙火、爆竹）、腐蝕性與生化品（強酸、強鹼、農藥、醫療廢棄物）、違禁品（毒品、槍砲彈藥、違法刀械）、活體動植物。若現場發現含有禁運品，本公司有權拒絕運送且不予退費。' },
      { title: '貴重物品可以放在行李箱裡嗎？', content: '現金、信用卡、票券、珠寶名錶、護照等重要證件，以及筆記型電腦、相機、空拍機等電子產品，請務必隨身攜帶。若堅持放入行李寄送，發生損壞或遺失時，僅依一般行李最高理賠限額賠償。' },
      { title: '易碎與易腐敗物品可以運送嗎？', content: '請避免攜帶未妥善防撞包裝的酒瓶、玻璃與陶瓷，需冷藏或冷凍的生鮮食物（目前僅提供常溫運送），以及榴槤、散裝鹹魚等氣味濃郁的物品。' },
    ],
  },
  {
    id: 'cancel',
    question: '取消/改期/退款',
    answer: [
      { title: '如何取消預約？', content: `在「我的訂單」點進訂單，按「取消訂單」。使用日前一天 ${CANCEL_BY} 前可以自行取消，扣除金流手續費（${CANCEL_FEE_PERCENT}）後退款；之後取消恕不退款。` },
      { title: '可以更改預約日期嗎？', content: `如需修改日期或民宿，請最晚於使用日前一天 ${CHANGE_BY} 前聯繫客服進行調整。` },
      { title: '在其他平台購買的可以取消嗎？', content: '退改規則依各平台（KKday/Klook/Trip.com）之公告為準，請至原平台辦理。' },
    ],
  },
  {
    id: 'order',
    question: '如何查詢訂單',
    answer: [
      { title: '在哪裡查詢訂單狀態？', content: '點選下方選單的「我的訂單」，即可查看行李目前是已收件、運送中或已送達。' },
    ],
  },
  {
    id: 'contact',
    question: '客服與聯絡方式',
    answer: [
      { title: '服務時間', content: CONTACT.hours },
      { title: '聯絡電話', content: CONTACT.phone },
      { title: '客服信箱', content: CONTACT.email },
      { title: '聯絡地址', content: CONTACT.address },
    ],
  },
]
