/**
 * 手绘物件图标表（obj-*）。
 *
 * 素材来源：团队自绘的一批教材插画风图标（拼版生成 → 切图 → 256px 补正方形）。
 * 缺图时一律回退到 `GameIcon` 的线性图标，所以这里不需要保证「一个都不能缺」。
 */
import art from '../assets/icons/obj-art.png'
import biology from '../assets/icons/obj-biology.png'
import cert from '../assets/icons/obj-cert.png'
import chemistry from '../assets/icons/obj-chemistry.png'
import chinese from '../assets/icons/obj-chinese.png'
import club from '../assets/icons/obj-club.png'
import computer from '../assets/icons/obj-computer.png'
import english from '../assets/icons/obj-english.png'
import exam from '../assets/icons/obj-exam.png'
import form from '../assets/icons/obj-form.png'
import general from '../assets/icons/obj-general.png'
import geography from '../assets/icons/obj-geography.png'
import grad from '../assets/icons/obj-grad.png'
import history from '../assets/icons/obj-history.png'
import home from '../assets/icons/obj-home.png'
import honor from '../assets/icons/obj-honor.png'
import library from '../assets/icons/obj-library.png'
import map from '../assets/icons/obj-map.png'
import math from '../assets/icons/obj-math.png'
import menu from '../assets/icons/obj-menu.png'
import money from '../assets/icons/obj-money.png'
import music from '../assets/icons/obj-music.png'
import notebook from '../assets/icons/obj-notebook.png'
import phone from '../assets/icons/obj-phone.png'
import physics from '../assets/icons/obj-physics.png'
import playground from '../assets/icons/obj-playground.png'
import politics from '../assets/icons/obj-politics.png'
import psychology from '../assets/icons/obj-psychology.png'
import save from '../assets/icons/obj-save.png'
import school from '../assets/icons/obj-school.png'
import sports from '../assets/icons/obj-sports.png'
import street from '../assets/icons/obj-street.png'

export const OBJ_ICONS: Record<string, string> = {
  art,
  biology,
  cert,
  chemistry,
  chinese,
  club,
  computer,
  english,
  exam,
  form,
  general,
  geography,
  grad,
  history,
  home,
  honor,
  library,
  map,
  math,
  menu,
  money,
  music,
  notebook,
  phone,
  physics,
  playground,
  politics,
  psychology,
  save,
  school,
  sports,
  street
}

/** 行动 id → 图标。同一面板内不重复，跨面板复用无所谓的。 */
const ACTION_ICONS: Record<string, string> = {
  // 教学楼
  study_focus: 'general',
  do_homework: 'form',
  review_study: 'exam',
  elem_drill: 'chinese',
  squeeze_water: 'notebook',
  ai_debug: 'computer',
  olympiad_grind: 'math',
  // 图书馆
  read_book: 'library',
  study_balanced: 'general',
  study_together: 'notebook',
  exchange_notes: 'exam',
  // 操场
  sport_play: 'playground',
  pe_drill: 'sports',
  // 社团楼
  club_activity: 'club',
  club_project: 'computer',
  // 商业街
  citywalk_anime: 'music',
  hangout_tea: 'street',
  date_partner: 'psychology',
  chores_errand: 'money',
  // 家里
  sleep_recover: 'home',
  talk_parents: 'phone',
  family_negotiate: 'form',
  personal_desk: 'psychology'
}

/** 地点 id → 图标 */
const LOCATION_ICONS: Record<string, string> = {
  classroom: 'school',
  library: 'library',
  playground: 'playground',
  club: 'club',
  street: 'street',
  home: 'home'
}

/** 分类兜底：行动数据里没有图标时按 category 给一个 */
const CATEGORY_ICONS: Record<string, string> = {
  study: 'general',
  relax: 'music',
  social: 'street'
}

const SUBJECT_ICON_OVERRIDES: Record<string, string> = {
  pe: 'sports',
  general: 'general'
}

const SUBJECT_ICON_SET = new Set([
  'chinese',
  'math',
  'english',
  'physics',
  'chemistry',
  'biology',
  'politics',
  'history',
  'geography',
  'pe'
])

export function actionIcon(id?: string, category?: string): string {
  if (id && ACTION_ICONS[id]) return ACTION_ICONS[id]
  if (category && CATEGORY_ICONS[category]) return CATEGORY_ICONS[category]
  return 'general'
}

export function locationIcon(id?: string): string {
  return (id && LOCATION_ICONS[id]) || 'map'
}

export function subjectIcon(id?: string): string {
  if (!id) return 'general'
  if (SUBJECT_ICON_OVERRIDES[id]) return SUBJECT_ICON_OVERRIDES[id]
  return SUBJECT_ICON_SET.has(id) ? id : 'general'
}

/** 直接按 obj-* 名字取图（系统按钮用：money / save / menu / notebook / phone / honor …） */
export function objIcon(name?: string): string | undefined {
  return name ? OBJ_ICONS[name] : undefined
}
