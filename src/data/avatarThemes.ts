export interface CharacterTheme {
  id: string
  bgTop: string
  bgBottom: string
  bgOrb: string
  skinMain: string
  skinShadow: string
  hair: string
  hairHighlight: string
  irisTop: string
  irisBottom: string
  blush: string
  accent: string
  hairKind:
    | 'boy_fluffy'
    | 'girl_hairpin'
    | 'zhixia_ribbon'
    | 'chenzhou_parted'
    | 'chenran_spiky'
    | 'wanqing_hime'
  glasses?: boolean
  sportHeadband?: boolean
  headphonesHigh?: boolean
}

export const CHARACTER_THEMES: Record<string, CharacterTheme> = {
  player_boy: {
    id: 'player_boy',
    bgTop: '#eff7ff',
    bgBottom: '#dbeeff',
    bgOrb: '#ffffff',
    skinMain: '#ffe7d4',
    skinShadow: '#f4c7a9',
    hair: '#43312b',
    hairHighlight: '#7a594d',
    irisTop: '#5c3317',
    irisBottom: '#d97706',
    blush: '#fb8585',
    accent: '#3b82f6',
    hairKind: 'boy_fluffy'
  },
  player_girl: {
    id: 'player_girl',
    bgTop: '#fff4ef',
    bgBottom: '#fde3d8',
    bgOrb: '#ffffff',
    skinMain: '#ffece0',
    skinShadow: '#f5ccb8',
    hair: '#352726',
    hairHighlight: '#6b4d4a',
    irisTop: '#4a2c1d',
    irisBottom: '#b45309',
    blush: '#fb7185',
    accent: '#f59e0b',
    hairKind: 'girl_hairpin'
  },
  lin_zhixia: {
    id: 'lin_zhixia',
    bgTop: '#fff1f4',
    bgBottom: '#ffdce5',
    bgOrb: '#ffffff',
    skinMain: '#ffebe0',
    skinShadow: '#f5c7b8',
    hair: '#5a3a2e',
    hairHighlight: '#8c5d4c',
    irisTop: '#7c2d12',
    irisBottom: '#fb7185',
    blush: '#fb7185',
    accent: '#f43f5e',
    hairKind: 'zhixia_ribbon'
  },
  lu_chenzhou: {
    id: 'lu_chenzhou',
    bgTop: '#eef6ff',
    bgBottom: '#d4e8fd',
    bgOrb: '#ffffff',
    skinMain: '#ffeadd',
    skinShadow: '#efc8b4',
    hair: '#222b3a',
    hairHighlight: '#4b5e7a',
    irisTop: '#1e3a8a',
    irisBottom: '#38bdf8',
    blush: '#f48989',
    accent: '#0284c7',
    hairKind: 'chenzhou_parted',
    glasses: true
  },
  chen_ran: {
    id: 'chen_ran',
    bgTop: '#fff7e6',
    bgBottom: '#fde4b8',
    bgOrb: '#ffffff',
    skinMain: '#fbd7ba',
    skinShadow: '#eab58f',
    hair: '#5c3822',
    hairHighlight: '#8f5939',
    irisTop: '#7c2d12',
    irisBottom: '#f59e0b',
    blush: '#f97316',
    accent: '#ea580c',
    hairKind: 'chenran_spiky',
    sportHeadband: true,
    headphonesHigh: true
  },
  su_wanqing: {
    id: 'su_wanqing',
    bgTop: '#f5f2ff',
    bgBottom: '#e4dcfe',
    bgOrb: '#ffffff',
    skinMain: '#fff0e6',
    skinShadow: '#f1cfbe',
    hair: '#23243b',
    hairHighlight: '#505482',
    irisTop: '#312e81',
    irisBottom: '#8b5cf6',
    blush: '#f472b6',
    accent: '#7c3aed',
    hairKind: 'wanqing_hime'
  }
}
