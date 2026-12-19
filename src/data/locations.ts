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
    name: '滨河学校 · 教学楼',
    shortName: '教学楼',
    subtitle: '上课写作业、错题挤水分、AI 找茬与考场冲刺',
    mapX: 50,
    mapY: 29,
    accent: '#2e6f56',
    npcHint: '常驻：林知夏 · 陆沉舟 · 赵敏'
  },
  {
    id: 'library',
    name: '滨河区图书馆',
    shortName: '图书馆',
    subtitle: '借书静读、掐表自习与互批错题本',
    mapX: 83,
    mapY: 30,
    accent: '#3a6fa8',
    npcHint: '常驻：陆沉舟 · 苏晚晴 · 书香同桌'
  },
  {
    id: 'playground',
    name: '学校西操场',
    shortName: '操场',
    subtitle: '打球跑圈撑体魄上限、一千米体测掐表特训',
    mapX: 14,
    mapY: 38,
    accent: '#d97236',
    npcHint: '常驻：陈燃 · 元气社团'
  },
  {
    id: 'club',
    name: '滨河绿道 · 社团活动室',
    shortName: '社团楼',
    subtitle: '社团折腾日常、三阶段创客小项目筹备（初中开放）',
    mapX: 71,
    mapY: 46,
    minStage: 'middle',
    accent: '#6d59a8',
    npcHint: '常驻：陈燃 · 苏晚晴 · 创客学姐'
  },
  {
    id: 'street',
    name: '滨河老商业街',
    shortName: '商业街',
    subtitle: '书店文具摊、放学买冰饮、跑腿攒钱与放学散步',
    mapX: 43,
    mapY: 73,
    accent: '#d45b7a',
    npcHint: '常驻：林知夏 · 街角才艺 · 放学同学'
  },
  {
    id: 'home',
    name: '老街四十七号 · 周记小卖部（家）',
    shortName: '家里',
    subtitle: '回楼上补觉、晚饭后跟梁慧芳周建国唠嗑与家庭议事',
    mapX: 77,
    mapY: 80,
    accent: '#b4692c',
    npcHint: '常驻：梁慧芳 · 周建国'
  }
]

export const LOCATION_MAP: Record<LocationId, LocationDef> = Object.fromEntries(
  CITY_LOCATIONS.map((l) => [l.id, l])
) as Record<LocationId, LocationDef>
