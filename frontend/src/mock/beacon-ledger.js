import { reactive } from 'vue'
import { BEACONS, BINDINGS, TERMINALS } from './terminals.js'
import { eventsOf, ordersOf } from './beacon-ops.js'

/**
 * 航标台账 · 数据来源 / 坐标系 / 最新回传点 / 归档关联 演示数据层
 *
 * 需求来源：《航标台账与地图》页面原型说明（2026-12-01）—— 列表「来源」区分自管档案与
 * 南保接入、南保只读并显示同步时间、表单录入坐标系、地图区分设标点与最新回传点、
 * 归档确认框列出关联终端/作业/预警。
 *
 * 为何先用本地数据：biz_beacon 表没有 source / sync_time / coord_system / 回传坐标字段，
 * 而 db/*.sql 与后端 module 四件套是生成物、禁止手改。这里改为从终端设备档案
 * （mock/terminals.js 的绑定关系与安装坐标）推导，接真实后端时在 biz_beacon 增列并替换本文件即可。
 */

export const SOURCE_SELF = 'self'
export const SOURCE_NANBAO = 'nanbao'
export const SOURCE_OPTIONS = [
  { value: SOURCE_SELF, label: '自管档案' },
  { value: SOURCE_NANBAO, label: '南保接入' }
]

/** 坐标系：演示态只存内存，接真实后端后落到 biz_beacon.coord_system */
export const COORD_SYSTEMS = ['CGCS2000 国家大地坐标系', 'WGS-84 坐标系', '当地独立坐标系']
const COORD_STORE = reactive({})

export function coordSystemOf(beaconNo) {
  return COORD_STORE[beaconNo] || COORD_SYSTEMS[0]
}
export function setCoordSystem(beaconNo, value) {
  if (beaconNo && value) COORD_STORE[beaconNo] = value
}

/** 航标当前有效绑定的终端（南保接入的终端 source=nanbao） */
export function terminalOfBeacon(beaconNo) {
  if (!beaconNo) return null
  const term = TERMINALS.find((t) => t.beaconNo === beaconNo && t.bindState === 'bound')
  return term || TERMINALS.find((t) => t.beaconNo === beaconNo) || null
}

function parseCoord(text) {
  if (!text || typeof text !== 'string') return null
  const parts = text.split(',').map((s) => Number(String(s).trim()))
  if (parts.length !== 2 || !isFinite(parts[0]) || !isFinite(parts[1])) return null
  return { lng: parts[0], lat: parts[1] }
}

/**
 * 台账行附带的来源信息。
 * @param {object} row biz_beacon 行
 */
export function ledgerMetaOf(row) {
  const no = (row && row.beaconNo) || ''
  const term = terminalOfBeacon(no)
  const nanbao = !!(term && term.source === 'nanbao')
  const report = term ? parseCoord(term.installCoord) : null
  return {
    beaconNo: no,
    sourceKey: nanbao ? SOURCE_NANBAO : SOURCE_SELF,
    sourceLabel: nanbao ? '南保接入' : '自管档案',
    sourceShort: nanbao ? '南保接入' : '自管',
    readonly: nanbao,
    syncAt: nanbao ? term.updatedAt || '' : row?.updateTime || row?.createTime || '',
    syncText: nanbao ? '同步于 ' + (term.updatedAt || '—') : '',
    terminal: term,
    terminalNo: term ? term.sn || '' : '',
    terminalModel: term ? term.model || '' : '',
    reportPoint: report,
    reportAt: term ? term.lastReport || '' : '',
    coordSystem: coordSystemOf(no)
  }
}

/** 地图上的最新回传点（来自终端安装/回传坐标） */
export function reportPointOf(row) {
  const meta = ledgerMetaOf(row)
  if (!meta.reportPoint) return null
  return { id: row.id, lng: meta.reportPoint.lng, lat: meta.reportPoint.lat, at: meta.reportAt, name: row.name }
}

/** 归档确认框要列出的关联数据量 */
export function archiveRelationsOf(row) {
  const hit = BEACONS.find((b) => b.no === row.beaconNo)
  const beaconId = hit ? hit.id : ''
  const terminals = beaconId ? BINDINGS.filter((b) => b.beaconId === beaconId).length : terminalOfBeacon(row.beaconNo) ? 1 : 0
  const orders = beaconId ? ordersOf(beaconId).length : 0
  const alarms = beaconId ? eventsOf(beaconId).length : 0
  return { terminals, orders, alarms }
}

/** 坐标合理性：经度 108~112、纬度 18~21 覆盖琼州海峡与海南岛沿岸 */
export function checkCoord(lng, lat) {
  const hasLng = lng !== null && lng !== undefined && lng !== ''
  const hasLat = lat !== null && lat !== undefined && lat !== ''
  if (!hasLng && !hasLat) return ''
  if (!hasLng || !hasLat) return '经度与纬度需同时填写'
  const x = Number(lng)
  const y = Number(lat)
  if (!isFinite(x) || !isFinite(y)) return '坐标必须是数字'
  if (x < 108 || x > 112) return '经度超出琼州海峡范围（108°~112°）'
  if (y < 18 || y > 21) return '纬度超出琼州海峡范围（18°~21°）'
  return ''
}

/** 设标点是否可定位 */
export function hasCoord(row) {
  const x = Number(row && row.lng)
  const y = Number(row && row.lat)
  return isFinite(x) && isFinite(y) && x !== 0 && y !== 0
}
