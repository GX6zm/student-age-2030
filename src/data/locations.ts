import type { LocationId, StageId } from '../types/game'

export interface LocationDef {
  id: LocationId
  name: string
  shortName: string
  subtitle: string
  mapX: number // percentage on 16:9 city map
  mapY: number // percentage on 16:9 city map
  minStage?: StageId
  accent: string
  npcHint: string
}

export const CITY_LOCATIONS: LocationDef[] = [
  {
    id: 'classroom',
    name: '重点中学 · 教学主楼',
    shortName: '教学楼',
    subtitle: '主动学习、完成作业、章节复习与考场冲刺',
    mapX: 50,
    mapY: 29,
    accent: '#2e6f56',
    npcHint: '常驻：林知夏 · 陆沉舟 · 班主任'
  },
  {
    id: 'library',
    name: '城市文化广场 · 图书馆',
    shortName: '图书馆',
    subtitle: '静心阅读、结伴自习与互讲错题',
    mapX: 83,
    mapY: 30,
    accent: '#3a6fa8',
    npcHint: '常驻：陆沉舟 · 苏晚晴 · 书香同桌'
  },
  {
    id: 'playground',
    name: '校西区 · 阳光操场',
    shortName: '操场',
    subtitle: '锻炼体魄上限、体育中考特训与解压奔跑',
    mapX: 14,
    mapY: 38,
    accent: '#d97236',
    npcHint: '常驻：陈燃 · 元气社团'
  },
  {
    id: 'club',
    name: '滨河绿道 · 社团创客中心',
    shortName: '社团楼',
    subtitle: '社团活动、跨回合创客项目筹备与跨界灵感',
    mapX: 71,
    mapY: 46,
    minStage: 'middle',
    accent: '#6d59a8',
    npcHint: '常驻：陈燃 · 苏晚晴 · 创客学姐'
  },
  {
    id: 'street',
    name: '校门外 · 梧桐商业街',
    shortName: '商业街',
    subtitle: '校园书店与小店、课后约茶、兼职打工与恋爱约会',
    mapX: 43,
    mapY: 73,
    accent: '#d45b7a',
    npcHint: '常驻：林知夏 · 街角才艺 · 放学同学'
  },
  {
    id: 'home',
    name: '花园小区 · 温馨之家',
    shortName: '家里',
    subtitle: '睡眠恢复精力、家庭谈心、家庭议事交涉与个人书桌',
    mapX: 77,
    mapY: 80,
    accent: '#b4692c',
    npcHint: '常驻：妈妈 · 爸爸'
  }
]

export const LOCATION_MAP: Record<LocationId, LocationDef> = Object.fromEntries(
  CITY_LOCATIONS.map((l) => [l.id, l])
) as Record<LocationId, LocationDef>
