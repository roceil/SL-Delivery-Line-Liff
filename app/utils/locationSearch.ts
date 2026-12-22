import type { Location } from '~/types/booking'

/** 全形轉半形、忽略大小寫與空白，「台」「臺」視為相同 */
function normalize(text: string) {
  return text.normalize('NFKC').toLowerCase().replace(/臺/g, '台').replace(/\s+/g, '')
}

/** 以名稱或地址搜尋；空格分隔的關鍵字要全部符合，名稱符合的排在前面 */
export function searchLocations(locations: Location[], keyword: string) {
  const terms = keyword.split(/\s+/).map(normalize).filter(Boolean)
  if (terms.length === 0)
    return locations

  const nameMatches: Location[] = []
  const addressMatches: Location[] = []

  for (const location of locations) {
    const name = normalize(location.name)
    if (terms.every(term => name.includes(term))) {
      nameMatches.push(location)
      continue
    }

    const text = `${name} ${normalize(location.address ?? '')}`
    if (terms.every(term => text.includes(term)))
      addressMatches.push(location)
  }

  return [...nameMatches, ...addressMatches]
}
