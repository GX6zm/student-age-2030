import type { LocationId, StageId } from '../../types/game'
import bgCampusMap from './bg-campus-map.jpg'
import bgClubRoom from './bg-club-room.jpg'
import bgElementary from './bg-elementary.jpg'
import bgExamHall from './bg-exam-hall.jpg'
import bgGraduation from './bg-graduation.jpg'
import bgHigh from './bg-high.jpg'
import bgHolidayWinter from './bg-holiday-winter.jpg'
import bgHome from './bg-home.jpg'
import bgLibrary from './bg-library.jpg'
import bgMiddle from './bg-middle.jpg'
import bgPlayground from './bg-playground.jpg'
import bgStreetShop from './bg-street-shop.jpg'
import bgTitle from './bg-title.jpg'

import boyElementary from './sprites/boy_elementary.webp'
import boyHigh from './sprites/boy_high.webp'
import boyMiddle from './sprites/boy_middle.webp'
import chenRan from './sprites/chen_ran.webp'
import chenRanMiddle from './sprites/chen_ran_middle.webp'
import dadSprite from './sprites/dad.webp'
import girlElementary from './sprites/girl_elementary.webp'
import girlHigh from './sprites/girl_high.webp'
import girlMiddle from './sprites/girl_middle.webp'
import linZhixia from './sprites/lin_zhixia.webp'
import linZhixiaElementary from './sprites/lin_zhixia_elementary.webp'
import linZhixiaHigh from './sprites/lin_zhixia_high.webp'
import luChenzhou from './sprites/lu_chenzhou.webp'
import luChenzhouHigh from './sprites/lu_chenzhou_high.webp'
import momSprite from './sprites/mom.webp'
import suWanqing from './sprites/su_wanqing.webp'
import teacherSprite from './sprites/teacher.webp'

export const STAGE_BACKGROUNDS: Record<StageId, string> = {
  elementary: bgElementary,
  middle: bgMiddle,
  high: bgHigh
}

export const TITLE_BG = bgTitle
export const CAMPUS_MAP_BG = bgCampusMap
export const EXAM_HALL_BG = bgExamHall
export const GRADUATION_BG = bgGraduation
export const HOLIDAY_WINTER_BG = bgHolidayWinter

export const LOCATION_BACKGROUNDS: Record<LocationId, string> = {
  classroom: bgHigh,
  library: bgLibrary,
  playground: bgPlayground,
  club: bgClubRoom,
  street: bgStreetShop,
  home: bgHome
}

export function getLocationBackground(
  location: LocationId,
  stage: StageId,
  opts?: { isExamTurn?: boolean; isWinterHoliday?: boolean }
): string {
  if (location === 'classroom') {
    if (opts?.isExamTurn) return bgExamHall
    return STAGE_BACKGROUNDS[stage]
  }
  if (location === 'home' && opts?.isWinterHoliday) {
    return bgHolidayWinter
  }
  return LOCATION_BACKGROUNDS[location]
}

export const CHARACTER_SPRITES: Record<
  string,
  Partial<Record<StageId, string>> & { default: string | null }
> = {
  player_boy: {
    elementary: boyElementary,
    middle: boyMiddle,
    high: boyHigh,
    default: boyMiddle
  },
  player_girl: {
    elementary: girlElementary,
    middle: girlMiddle,
    high: girlHigh,
    default: girlMiddle
  },
  lin_zhixia: {
    elementary: linZhixiaElementary,
    middle: linZhixia,
    high: linZhixiaHigh,
    default: linZhixia
  },
  lu_chenzhou: {
    middle: luChenzhou,
    high: luChenzhouHigh,
    default: luChenzhou
  },
  chen_ran: {
    middle: chenRanMiddle,
    high: chenRan,
    default: chenRanMiddle
  },
  su_wanqing: {
    high: suWanqing,
    default: suWanqing
  },
  mom: { default: momSprite },
  dad: { default: dadSprite },
  teacher: { default: teacherSprite },
  // 预留女角色空位：等待后续补充立绘
  heroine_3: { default: null },
  heroine_4: { default: null },
  heroine_5: { default: null },
  heroine_6: { default: null }
}

export function getCharacterSprite(
  characterId: string,
  stage: StageId
): string | null {
  const entry = CHARACTER_SPRITES[characterId]
  if (!entry) return null
  return entry[stage] ?? entry.default
}
