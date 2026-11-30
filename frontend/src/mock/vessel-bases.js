/**
 * 船舶档案 · 停靠基地台账（前端演示数据）
 *
 * 「船舶档案」地图视图按授权范围展示已登记的停靠基地：只有 registered && authorized 且
 * 有坐标的基地才落到图上。船船记录里的 berthBase 是文本，与这里按名称关联。
 * 昌江基地故意不登记坐标，用来演示「基地未登记坐标时仍能查看船舶记录，定位入口提示
 * 『停靠基地暂无位置』」。
 */
export const VESSEL_BASES = [
  { name: '海口养护基地码头', lng: 110.316, lat: 20.13, registered: true, authorized: true },
  { name: '海安养护基地码头', lng: 110.196, lat: 20.243, registered: true, authorized: true },
  { name: '徐闻养护基地码头', lng: 110.17, lat: 20.226, registered: true, authorized: true },
  { name: '澄迈养护基地码头', lng: 110.016, lat: 19.92, registered: true, authorized: true },
  { name: '临高养护基地码头', lng: 109.7, lat: 19.91, registered: true, authorized: true },
  { name: '儋州养护基地码头', lng: 109.203, lat: 19.747, registered: true, authorized: true },
  { name: '东方养护基地码头', lng: 108.65, lat: 19.1, registered: true, authorized: true },
  { name: '昌江养护基地码头', lng: null, lat: null, registered: true, authorized: true },
  { name: '乐东养护基地码头', lng: 109.17, lat: 18.6, registered: true, authorized: true },
  { name: '三亚养护基地码头', lng: 109.512, lat: 18.252, registered: true, authorized: true },
  { name: '文昌养护基地码头', lng: 110.8, lat: 19.61, registered: true, authorized: true },
  { name: '琼海养护基地码头', lng: 110.47, lat: 19.26, registered: true, authorized: true },
  { name: '雷州养护基地码头', lng: 110.1, lat: 20.6, registered: true, authorized: true }
]

const baseMap = new Map(VESSEL_BASES.map((b) => [b.name, b]))

/** 停靠基地是否已登记坐标（地图视图与「地图定位」入口用）。 */
export function baseHasCoords(name) {
  const b = baseMap.get(name)
  return !!(b && b.lng !== null && b.lng !== undefined && b.lat !== null && b.lat !== undefined)
}

export function getBase(name) {
  return baseMap.get(name) || null
}

/** 地图可展示的基地：已登记、已授权、且有坐标。 */
export function mapBases() {
  return VESSEL_BASES.filter(
    (b) => b.registered && b.authorized && b.lng !== null && b.lng !== undefined && b.lat !== null && b.lat !== undefined
  )
}
