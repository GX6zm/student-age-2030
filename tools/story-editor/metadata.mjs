/**
 * 编辑器的静态元数据（与 src/types/game.ts、src/data/characters.ts、src/data/phases.ts 对齐）。
 * 仅用于表单下拉、命名与校验；不参与游戏运行。
 */

export const STAGES = [
  { id: 'elementary', label: '小学' },
  { id: 'middle', label: '初中' },
  { id: 'high', label: '高中' }
]

export const MOODS = [
  { id: 'normal', label: '平静 normal' },
  { id: 'happy', label: '开心 happy' },
  { id: 'tired', label: '疲惫 tired' },
  { id: 'shock', label: '震惊 shock' },
  { id: 'determined', label: '坚定 determined' }
]

export const LOCATIONS = [
  { id: 'classroom', label: '教学楼' },
  { id: 'library', label: '图书馆' },
  { id: 'playground', label: '操场' },
  { id: 'club', label: '社团楼' },
  { id: 'street', label: '商业街' },
  { id: 'home', label: '家里' }
]

export const SUBJECTS = [
  { id: 'chinese', label: '语文' },
  { id: 'math', label: '数学' },
  { id: 'english', label: '英语' },
  { id: 'general', label: '科学综合' },
  { id: 'physics', label: '物理' },
  { id: 'chemistry', label: '化学' },
  { id: 'biology', label: '生物' },
  { id: 'politics', label: '道法/政治' },
  { id: 'history', label: '历史' },
  { id: 'geography', label: '地理' },
  { id: 'pe', label: '体育与健康' }
]

export const STATS = [
  { id: 'discipline', label: '自律' },
  { id: 'logic', label: '智力' },
  { id: 'eq', label: '情商' },
  { id: 'grit', label: '韧性' },
  { id: 'tech', label: '信息素养' }
]

export const VITALS = [
  { id: 'energy', label: '精力' },
  { id: 'mood', label: '心情' },
  { id: 'stress', label: '压力' },
  { id: 'health', label: '体魄' }
]

export const TENDENCIES = [
  { id: 'upright', label: '正直' },
  { id: 'rebel', label: '叛逆' },
  { id: 'greed', label: '贪婪' },
  { id: 'tact', label: '圆滑' },
  { id: 'calm', label: '冷静' },
  { id: 'brave', label: '勇敢' }
]

export const CLASSMATES = [
  { id: 'lin_zhixia', name: '林知夏', placeholder: false, canRomance: true },
  { id: 'su_wanqing', name: '苏晚晴', placeholder: false, canRomance: true },
  { id: 'heroine_3', name: '待定女角色 ③（预留）', placeholder: true, canRomance: true },
  { id: 'heroine_4', name: '待定女角色 ④（预留）', placeholder: true, canRomance: true },
  { id: 'heroine_5', name: '待定女角色 ⑤（预留）', placeholder: true, canRomance: true },
  { id: 'heroine_6', name: '待定女角色 ⑥（预留）', placeholder: true, canRomance: true },
  { id: 'lu_chenzhou', name: '陆沉舟', placeholder: false, canRomance: false },
  { id: 'chen_ran', name: '陈燃', placeholder: false, canRomance: false }
]

export const SPEAKERS = [
  { id: 'player', name: '我', group: '主角 / 旁白' },
  { id: 'narrator', name: '旁白', group: '主角 / 旁白' },
  { id: 'mom', name: '梁慧芳', group: '家人 / 老师' },
  { id: 'dad', name: '周建国', group: '家人 / 老师' },
  { id: 'teacher', name: '赵敏', group: '家人 / 老师' },
  ...CLASSMATES.map((c) => ({ id: c.id, name: c.name, group: '同学 / 角色' }))
]

export const SPEAKER_NAME = Object.fromEntries(SPEAKERS.map((s) => [s.id, s.name]))

export const SCHOOL_TIERS = [
  { id: 'top', label: '顶尖' },
  { id: 'key', label: '重点' },
  { id: 'normal', label: '普通' },
  { id: 'underdog', label: '逆袭' }
]

export const RELATION_MODES = [
  { id: 'normal', label: '普通 normal' },
  { id: 'bestie', label: '挚友 bestie' },
  { id: 'romance', label: '恋爱 romance' }
]

export const GROUP_CHANNELS = [
  { id: 'family', label: '家人群 family' },
  { id: 'class', label: '班级群 class' },
  { id: 'dm', label: '私聊 dm' }
]

export const SOCIAL_CHANNELS = [
  { id: 'watch', label: '电话手表 watch' },
  { id: 'moments', label: '朋友圈 moments' },
  { id: 'wall', label: '校园墙 wall' }
]

export const CATEGORIES = [
  { id: 'story', label: '主线剧情', prefix: 'story_' },
  { id: 'events', label: '日常 / 节点事件', prefix: 'evt_' },
  { id: 'routes', label: '角色个人线', prefix: 'route_' }
]

export const TAG_COLORS = {
  story: '#b45309',
  events: '#2e6f56',
  routes: '#7c3aed'
}

export function categoryLabel(category) {
  return CATEGORIES.find((c) => c.id === category)?.label ?? category ?? '未知'
}
