import type { StageId } from '../../types/game'
import bgElementary from './bg-elementary.jpg'
import bgHigh from './bg-high.jpg'
import bgMiddle from './bg-middle.jpg'

import boyElementary from './sprites/boy_elementary.webp'
import boyHigh from './sprites/boy_high.webp'
import boyMiddle from './sprites/boy_middle.webp'
import chenRan from './sprites/chen_ran.webp'
import chenRanMiddle from './sprites/chen_ran_middle.webp'
import girlElementary from './sprites/girl_elementary.webp'
import girlHigh from './sprites/girl_high.webp'
import girlMiddle from './sprites/girl_middle.webp'
import linZhixia from './sprites/lin_zhixia.webp'
import linZhixiaElementary from './sprites/lin_zhixia_elementary.webp'
import linZhixiaHigh from './sprites/lin_zhixia_high.webp'
import luChenzhou from './sprites/lu_chenzhou.webp'
import luChenzhouHigh from './sprites/lu_chenzhou_high.webp'
import suWanqing from './sprites/su_wanqing.webp'

export const STAGE_BACKGROUNDS: Record<StageId, string> = {
  elementary: bgElementary,
  middle: bgMiddle,
  high: bgHigh
}

export const TITLE_BG = bgHigh

export const CHARACTER_SPRITES: Record<
  string,
  Partial<Record<StageId, string>> & { default: string }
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
  }
}

export function getCharacterSprite(
  characterId: string,
  stage: StageId
): string {
  const entry = CHARACTER_SPRITES[characterId] ?? CHARACTER_SPRITES.player_boy
  return entry[stage] ?? entry.default
}
