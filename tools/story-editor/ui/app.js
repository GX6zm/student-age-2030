import { createApp } from '/vendor/vue.esm-browser.prod.js'

/* ------------------------------------------------------------------ *
 * 纯函数工具
 * ------------------------------------------------------------------ */

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

const CATEGORY_COLORS = {
  story: '#b45309',
  events: '#2e6f56',
  routes: '#7c3aed'
}

const CATEGORY_LABELS = {
  story: '主线剧情',
  events: '日常 / 节点事件',
  routes: '角色个人线'
}

const STAGE_LABELS = {
  elementary: '小学',
  middle: '初中',
  high: '高中'
}

const SIMPLE_NUMBER_KEYS = [
  'allActiveMastery', 'inflated', 'money', 'enthusiasm', 'motivation', 'trust',
  'experience', 'achievement', 'strategyPoints', 'explorePoints', 'competitionPoints',
  'parentBond'
]
const SIMPLE_STRING_KEYS = [
  'setFlag', 'clearFlag', 'unlockStrategyId', 'grantKeepsake', 'promptConfessionId'
]
const NUMBER_MAP_GROUPS = ['mastery', 'stats', 'vitals', 'tendencies', 'affinity', 'vindicateStoryBonus']
const NUMERIC_CONDITION_KEYS = ['minTurn', 'maxTurn', 'exactTurn', 'minStress', 'minInflated', 'minMoney']
const STRING_CONDITION_KEYS = ['stage', 'schoolTier', 'hasFlag', 'notFlag']

/** 把界面上的空值清理掉，得到适合写入 JSON 的干净事件。 */
function cleanEvent(raw) {
  const event = clone(raw || {})
  if (!isPlainObject(event)) return {}

  if (isPlainObject(event.condition)) {
    if (!cleanCondition(event.condition)) delete event.condition
  } else if (event.condition === null || event.condition === '') {
    delete event.condition
  }
  pruneEmptyString(event, ['location', 'unlockHint', 'routeCharacterId'])
  normalizeOptionalNumber(event, 'priority')
  if (event.routeChapter === '' || event.routeChapter === null || event.routeChapter === undefined) {
    delete event.routeChapter
  } else if (typeof event.routeChapter === 'string' && event.routeChapter.trim() !== '') {
    event.routeChapter = Number(event.routeChapter)
  }
  if (typeof event.id === 'string') event.id = event.id.trim()
  if (typeof event.title === 'string') event.title = event.title.trim()
  if (typeof event.sceneTag === 'string') event.sceneTag = event.sceneTag.trim()

  if (Array.isArray(event.lines)) {
    for (const line of event.lines) {
      if (!isPlainObject(line)) continue
      pruneEmptyString(line, ['mood', 'scene'])
    }
  }
  if (Array.isArray(event.choices)) {
    for (const choice of event.choices) {
      if (!isPlainObject(choice)) continue
      pruneEmptyString(choice, ['hint'])
      if (isPlainObject(choice.condition)) {
        if (!cleanCondition(choice.condition)) delete choice.condition
      } else if (choice.condition === null || choice.condition === '') {
        delete choice.condition
      }
      if (isPlainObject(choice.effects)) {
        cleanEffects(choice.effects)
      } else if (choice.effects === null || choice.effects === '') {
        delete choice.effects
      }
    }
  }
  return event
}

function pruneEmptyString(obj, keys) {
  for (const key of keys) {
    if (obj[key] === '' || obj[key] === null || obj[key] === undefined) delete obj[key]
  }
}

function normalizeOptionalNumber(obj, key) {
  const value = obj[key]
  if (value === '' || value === null || value === undefined) {
    delete obj[key]
  } else if (typeof value === 'string' && value.trim() !== '') {
    obj[key] = Number(value)
  }
}

function cleanCondition(cond) {
  for (const key of STRING_CONDITION_KEYS) {
    if (cond[key] === '' || cond[key] === null || cond[key] === undefined) {
      delete cond[key]
    } else if (typeof cond[key] === 'string') {
      cond[key] = cond[key].trim()
    }
  }
  for (const key of NUMERIC_CONDITION_KEYS) {
    normalizeOptionalNumber(cond, key)
  }
  for (const group of ['minStat', 'minAffinity']) {
    if (!isPlainObject(cond[group])) {
      if (cond[group] === null || cond[group] === '') delete cond[group]
      continue
    }
    for (const [k, v] of Object.entries(cond[group])) {
      if (v === '' || v === null || v === undefined) {
        delete cond[group][k]
      } else if (typeof v === 'string' && v.trim() !== '') {
        const n = Number(v)
        if (Number.isFinite(n)) cond[group][k] = n
      }
    }
    if (Object.keys(cond[group]).length === 0) delete cond[group]
  }
  if (Array.isArray(cond.stages) && cond.stages.length === 0) delete cond.stages
  return Object.keys(cond).length > 0
}

function cleanEffects(effects) {
  for (const group of NUMBER_MAP_GROUPS) {
    if (!isPlainObject(effects[group])) {
      if (effects[group] === null || effects[group] === '') delete effects[group]
      continue
    }
    for (const [k, v] of Object.entries(effects[group])) {
      if (v === '' || v === null || v === undefined) {
        delete effects[group][k]
      } else if (typeof v === 'string' && v.trim() !== '') {
        const n = Number(v)
        if (Number.isFinite(n)) effects[group][k] = n
      }
    }
    if (Object.keys(effects[group]).length === 0) delete effects[group]
  }
  for (const key of SIMPLE_NUMBER_KEYS) normalizeOptionalNumber(effects, key)
  for (const key of SIMPLE_STRING_KEYS) {
    if (effects[key] === '' || effects[key] === null || effects[key] === undefined) {
      delete effects[key]
    } else if (typeof effects[key] === 'string') {
      effects[key] = effects[key].trim()
    }
  }
  if (isPlainObject(effects.setRouteStage)) {
    normalizeOptionalNumber(effects.setRouteStage, 'stage')
  }
  if (isPlainObject(effects.setRelationMode)) {
    pruneEmptyString(effects.setRelationMode, ['classmateId', 'mode'])
  }
  if (isPlainObject(effects.groupMessage)) {
    if (effects.groupMessage.redPacketAmount === '' || effects.groupMessage.redPacketAmount === null) {
      delete effects.groupMessage.redPacketAmount
    } else {
      normalizeOptionalNumber(effects.groupMessage, 'redPacketAmount')
    }
  }
  if (isPlainObject(effects.socialPost)) {
    pruneEmptyString(effects.socialPost, ['tag'])
  }
}

/** 载入表单前补齐渲染所需的空结构（不会丢弃未知字段）。 */
function ensureForForm(raw) {
  const event = clone(raw || {})
  if (!isPlainObject(event)) return {}
  if (!isPlainObject(event.condition)) event.condition = {}
  if (!Array.isArray(event.lines)) event.lines = []
  event.lines = event.lines.map((line) => {
    if (!isPlainObject(line)) return { speakerId: 'narrator', speakerName: '旁白', text: '' }
    if (typeof line.speakerId !== 'string') line.speakerId = line.speakerId == null ? '' : String(line.speakerId)
    if (typeof line.speakerName !== 'string') line.speakerName = line.speakerName == null ? '' : String(line.speakerName)
    if (typeof line.text !== 'string') line.text = line.text == null ? '' : String(line.text)
    if (line.scene !== undefined && typeof line.scene !== 'string') line.scene = String(line.scene)
    return line
  })
  if (!Array.isArray(event.choices)) event.choices = []
  event.choices = event.choices.map((choice) => {
    if (!isPlainObject(choice)) return { id: '', label: '', hint: '', resultText: '', effects: {} }
    if (!isPlainObject(choice.effects)) choice.effects = {}
    if (choice.condition !== undefined && !isPlainObject(choice.condition)) choice.condition = {}
    if (typeof choice.id !== 'string') choice.id = choice.id == null ? '' : String(choice.id)
    if (typeof choice.label !== 'string') choice.label = choice.label == null ? '' : String(choice.label)
    if (typeof choice.resultText !== 'string') choice.resultText = choice.resultText == null ? '' : String(choice.resultText)
    if (choice.hint !== undefined && typeof choice.hint !== 'string') choice.hint = String(choice.hint)
    return choice
  })
  if (typeof event.id !== 'string') event.id = event.id == null ? '' : String(event.id)
  if (typeof event.title !== 'string') event.title = event.title == null ? '' : String(event.title)
  if (typeof event.sceneTag !== 'string') event.sceneTag = event.sceneTag == null ? '' : String(event.sceneTag)
  return event
}

function normalizeSummaries(raw) {
  const out = {}
  for (const [id, summary] of Object.entries(raw || {})) {
    const copy = clone(isPlainObject(summary) ? summary : {})
    copy.id = typeof copy.id === 'string' ? copy.id : id
    copy.routeTitle = typeof copy.routeTitle === 'string' ? copy.routeTitle : ''
    const titles = Array.isArray(copy.chapterTitles) ? copy.chapterTitles.slice(0, 5) : []
    copy.chapterTitles = titles.map((t) => (typeof t === 'string' ? t : ''))
    while (copy.chapterTitles.length < 5) copy.chapterTitles.push('')
    for (const key of ['romanceEpilogue', 'bestieEpilogue', 'warmNormalEpilogue', 'distantNormalEpilogue']) {
      if (typeof copy[key] !== 'string') copy[key] = ''
    }
    out[id] = copy
  }
  return out
}

function buildNewEvent(id, title, category, stage) {
  const event = {
    id,
    title,
    stage,
    sceneTag: '新场景',
    once: true,
    priority: category === 'story' ? 99 : category === 'routes' ? 30 : 10,
    condition: {},
    speakerId: 'narrator',
    lines: [{ speakerId: 'narrator', speakerName: '旁白', text: '' }],
    choices: [{ id: 'c1', label: '', hint: '', resultText: '', effects: {} }]
  }
  if (category === 'routes') {
    event.routeCharacterId = 'lin_zhixia'
    event.routeChapter = 1
    event.unlockHint = ''
  }
  return event
}

/* ------------------------------------------------------------------ *
 * 条件编辑组件
 * ------------------------------------------------------------------ */

const ConditionEditor = {
  name: 'ConditionEditor',
  props: {
    condition: { type: Object, required: true },
    meta: { type: Object, required: true },
    suggestions: { type: Object, required: true }
  },
  methods: {
    shortName(c) {
      return c.name.replace(/（.*$/, '')
    },
    mapNum(group, key) {
      const map = this.condition[group]
      const value = isPlainObject(map) ? map[key] : undefined
      return value ?? ''
    },
    setMapNum(group, key, raw) {
      const value = raw === '' ? null : Number(raw)
      if (value === null || !Number.isFinite(value)) {
        const map = this.condition[group]
        if (isPlainObject(map)) {
          delete map[key]
          if (Object.keys(map).length === 0) delete this.condition[group]
        }
        return
      }
      if (!isPlainObject(this.condition[group])) this.condition[group] = {}
      this.condition[group][key] = value
    },
    scalar(key) {
      const value = this.condition[key]
      return value ?? ''
    },
    setScalar(key, raw) {
      const value = raw === '' ? null : Number(raw)
      if (value === null || !Number.isFinite(value)) delete this.condition[key]
      else this.condition[key] = value
    },
    stageChecked(id) {
      return Array.isArray(this.condition.stages) && this.condition.stages.includes(id)
    },
    toggleStage(id, e) {
      let list = Array.isArray(this.condition.stages) ? [...this.condition.stages] : []
      if (e.target.checked) {
        if (!list.includes(id)) list.push(id)
      } else {
        list = list.filter((x) => x !== id)
      }
      const order = this.meta.stages.map((s) => s.id)
      list.sort((a, b) => order.indexOf(a) - order.indexOf(b))
      if (list.length) this.condition.stages = list
      else delete this.condition.stages
    }
  },
  template: `
    <div class="cond-editor">
      <div class="form-grid cols-3">
        <label>学段（单选 stage）
          <select v-model="condition.stage">
            <option value="">不限</option>
            <option v-for="s in meta.stages" :key="s.id" :value="s.id">{{ s.label }}</option>
          </select>
        </label>
        <label>学校档位 schoolTier
          <select v-model="condition.schoolTier">
            <option value="">不限</option>
            <option v-for="s in meta.schoolTiers" :key="s.id" :value="s.id">{{ s.label }}</option>
          </select>
        </label>
        <div class="field-block">
          <span class="field-label">学段（多选 stages）</span>
          <div class="checks">
            <label v-for="s in meta.stages" :key="s.id" class="check-inline">
              <input type="checkbox" :checked="stageChecked(s.id)" @change="toggleStage(s.id, $event)"> {{ s.label }}
            </label>
          </div>
        </div>
        <label>最早回合 minTurn
          <input type="number" min="1" max="78" v-model.number="condition.minTurn" placeholder="不限">
        </label>
        <label>最晚回合 maxTurn
          <input type="number" min="1" max="78" v-model.number="condition.maxTurn" placeholder="不限">
        </label>
        <label>精确回合 exactTurn
          <input type="number" min="1" max="78" v-model.number="condition.exactTurn" placeholder="不限">
        </label>
      </div>

      <details class="sub-details">
        <summary>数值门槛（最低属性 / 压力 / 虚假掌握 / 零花钱）</summary>
        <div class="form-grid cols-3">
          <label v-for="st in meta.stats" :key="st.id">最低{{ st.label }}
            <input type="number" :value="mapNum('minStat', st.id)" placeholder="不限" @input="setMapNum('minStat', st.id, $event.target.value)">
          </label>
          <label>最低压力 minStress
            <input type="number" :value="scalar('minStress')" placeholder="不限" @input="setScalar('minStress', $event.target.value)">
          </label>
          <label>最低虚假掌握 minInflated
            <input type="number" :value="scalar('minInflated')" placeholder="不限" @input="setScalar('minInflated', $event.target.value)">
          </label>
          <label>最低零花钱 minMoney
            <input type="number" :value="scalar('minMoney')" placeholder="不限" @input="setScalar('minMoney', $event.target.value)">
          </label>
        </div>
      </details>

      <details class="sub-details">
        <summary>角色好感门槛 minAffinity</summary>
        <div class="form-grid cols-4">
          <label v-for="c in meta.classmates" :key="c.id">{{ shortName(c) }}
            <input type="number" :value="mapNum('minAffinity', c.id)" placeholder="不限" @input="setMapNum('minAffinity', c.id, $event.target.value)">
          </label>
        </div>
      </details>

      <div class="form-grid cols-2">
        <label>需要 flag（hasFlag）
          <input v-model.trim="condition.hasFlag" list="flag-suggestions" placeholder="留空 = 不要求">
        </label>
        <label>禁止 flag（notFlag）
          <input v-model.trim="condition.notFlag" list="flag-suggestions" placeholder="留空 = 不限制">
        </label>
      </div>
    </div>
  `
}

/* ------------------------------------------------------------------ *
 * 效果编辑组件
 * ------------------------------------------------------------------ */

const EffectsEditor = {
  name: 'EffectsEditor',
  props: {
    effects: { type: Object, required: true },
    meta: { type: Object, required: true },
    suggestions: { type: Object, required: true }
  },
  methods: {
    shortName(c) {
      return c.name.replace(/（.*$/, '')
    },
    simple(key) {
      const value = this.effects[key]
      return value ?? ''
    },
    setSimple(key, raw) {
      const value = raw === '' ? null : Number(raw)
      if (value === null || !Number.isFinite(value)) delete this.effects[key]
      else this.effects[key] = value
    },
    mapNum(group, key) {
      const map = this.effects[group]
      const value = isPlainObject(map) ? map[key] : undefined
      return value ?? ''
    },
    setMapNum(group, key, raw) {
      const value = raw === '' ? null : Number(raw)
      if (value === null || !Number.isFinite(value)) {
        const map = this.effects[group]
        if (isPlainObject(map)) {
          delete map[key]
          if (Object.keys(map).length === 0) delete this.effects[group]
        }
        return
      }
      if (!isPlainObject(this.effects[group])) this.effects[group] = {}
      this.effects[group][key] = value
    },
    macroEnabled(name) {
      return !!this.effects[name]
    },
    toggleMacro(name, enabled) {
      if (!enabled) {
        delete this.effects[name]
        return
      }
      if (this.effects[name]) return
      const defaults = {
        setRouteStage: { classmateId: 'lin_zhixia', stage: 1 },
        setRelationMode: { classmateId: 'lin_zhixia', mode: 'bestie' },
        groupMessage: { sender: '', channel: 'dm', content: '' },
        socialPost: { authorId: '', authorName: '', channel: 'moments', content: '', tag: '' }
      }
      this.effects[name] = clone(defaults[name])
    }
  },
  template: `
    <div class="fx-editor">
      <details class="fx-group" open>
        <summary>基础数值</summary>
        <div class="form-grid cols-4">
          <label>零花钱 money <input type="number" :value="simple('money')" placeholder="0" @input="setSimple('money', $event.target.value)"></label>
          <label>热情 enthusiasm <input type="number" :value="simple('enthusiasm')" placeholder="0" @input="setSimple('enthusiasm', $event.target.value)"></label>
          <label>动力 motivation <input type="number" :value="simple('motivation')" placeholder="0" @input="setSimple('motivation', $event.target.value)"></label>
          <label>信任 trust <input type="number" :value="simple('trust')" placeholder="0" @input="setSimple('trust', $event.target.value)"></label>
          <label>经验 experience <input type="number" :value="simple('experience')" placeholder="0" @input="setSimple('experience', $event.target.value)"></label>
          <label>成就 achievement <input type="number" :value="simple('achievement')" placeholder="0" @input="setSimple('achievement', $event.target.value)"></label>
          <label>策略点 strategyPoints <input type="number" :value="simple('strategyPoints')" placeholder="0" @input="setSimple('strategyPoints', $event.target.value)"></label>
          <label>探索点 explorePoints <input type="number" :value="simple('explorePoints')" placeholder="0" @input="setSimple('explorePoints', $event.target.value)"></label>
          <label>竞赛点 competitionPoints <input type="number" :value="simple('competitionPoints')" placeholder="0" @input="setSimple('competitionPoints', $event.target.value)"></label>
          <label>亲子值 parentBond <input type="number" :value="simple('parentBond')" placeholder="0" @input="setSimple('parentBond', $event.target.value)"></label>
          <label>全科掌握 allActiveMastery <input type="number" :value="simple('allActiveMastery')" placeholder="0" @input="setSimple('allActiveMastery', $event.target.value)"></label>
          <label>虚假掌握 inflated <input type="number" :value="simple('inflated')" placeholder="0" @input="setSimple('inflated', $event.target.value)"></label>
        </div>
      </details>

      <details class="fx-group">
        <summary>属性 stats / 状态 vitals</summary>
        <div class="fx-subtitle">属性（涨跌点）</div>
        <div class="form-grid cols-5">
          <label v-for="st in meta.stats" :key="st.id">{{ st.label }} <input type="number" :value="mapNum('stats', st.id)" placeholder="0" @input="setMapNum('stats', st.id, $event.target.value)"></label>
        </div>
        <div class="fx-subtitle">状态</div>
        <div class="form-grid cols-4">
          <label v-for="v in meta.vitals" :key="v.id">{{ v.label }} <input type="number" :value="mapNum('vitals', v.id)" placeholder="0" @input="setMapNum('vitals', v.id, $event.target.value)"></label>
        </div>
      </details>

      <details class="fx-group">
        <summary>学科掌握 mastery（涨跌点）</summary>
        <div class="form-grid cols-4">
          <label v-for="s in meta.subjects" :key="s.id">{{ s.label }} <input type="number" :value="mapNum('mastery', s.id)" placeholder="0" @input="setMapNum('mastery', s.id, $event.target.value)"></label>
        </div>
      </details>

      <details class="fx-group">
        <summary>角色好感 affinity</summary>
        <div class="form-grid cols-4">
          <label v-for="c in meta.classmates" :key="c.id">{{ shortName(c) }} <input type="number" :value="mapNum('affinity', c.id)" placeholder="0" @input="setMapNum('affinity', c.id, $event.target.value)"></label>
        </div>
      </details>

      <details class="fx-group">
        <summary>性格倾向 tendencies / 证据加成 vindicateStoryBonus</summary>
        <div class="fx-subtitle">性格倾向</div>
        <div class="form-grid cols-3">
          <label v-for="t in meta.tendencies" :key="t.id">{{ t.label }} <input type="number" :value="mapNum('tendencies', t.id)" placeholder="0" @input="setMapNum('tendencies', t.id, $event.target.value)"></label>
        </div>
        <div class="fx-subtitle">证据加成（0..0.35，常用于个人线选项）</div>
        <div class="form-grid cols-4">
          <label v-for="c in meta.classmates" :key="c.id">{{ shortName(c) }} <input type="number" step="0.01" :value="mapNum('vindicateStoryBonus', c.id)" placeholder="0" @input="setMapNum('vindicateStoryBonus', c.id, $event.target.value)"></label>
        </div>
      </details>

      <details class="fx-group">
        <summary>标记 / 解锁 / 特殊指令</summary>
        <div class="form-grid cols-2">
          <label>设置 flag setFlag <input v-model.trim="effects.setFlag" list="flag-suggestions" placeholder="例如 vol1_has_watch"></label>
          <label>清除 flag clearFlag <input v-model.trim="effects.clearFlag" list="flag-suggestions"></label>
          <label>解锁策略卡 unlockStrategyId <input v-model.trim="effects.unlockStrategyId" list="strategy-suggestions"></label>
          <label>获得珍视物 grantKeepsake <input v-model.trim="effects.grantKeepsake" list="keepsake-suggestions"></label>
          <label>发起表白 promptConfessionId <input v-model.trim="effects.promptConfessionId" list="character-suggestions"></label>
        </div>
      </details>

      <details class="fx-group">
        <summary>关系 / 消息 / 动态（结构化效果）</summary>
        <div class="macro-row">
          <label class="check-line"><input type="checkbox" :checked="macroEnabled('setRouteStage')" @change="toggleMacro('setRouteStage', $event.target.checked)"> 推进个人线阶段 setRouteStage</label>
        </div>
        <div v-if="effects.setRouteStage" class="macro-box form-grid cols-2">
          <label>角色 <select v-model="effects.setRouteStage.classmateId"><option v-for="c in meta.classmates" :key="c.id" :value="c.id">{{ shortName(c) }}（{{ c.id }}）</option></select></label>
          <label>阶段（0–5） <input type="number" min="0" max="5" v-model.number="effects.setRouteStage.stage"></label>
        </div>
        <div class="macro-row">
          <label class="check-line"><input type="checkbox" :checked="macroEnabled('setRelationMode')" @change="toggleMacro('setRelationMode', $event.target.checked)"> 设置关系模式 setRelationMode</label>
        </div>
        <div v-if="effects.setRelationMode" class="macro-box form-grid cols-2">
          <label>角色 <select v-model="effects.setRelationMode.classmateId"><option v-for="c in meta.classmates" :key="c.id" :value="c.id">{{ shortName(c) }}（{{ c.id }}）</option></select></label>
          <label>模式 <select v-model="effects.setRelationMode.mode"><option v-for="m in meta.relationModes" :key="m.id" :value="m.id">{{ m.label }}</option></select></label>
        </div>
        <div class="macro-row">
          <label class="check-line"><input type="checkbox" :checked="macroEnabled('groupMessage')" @change="toggleMacro('groupMessage', $event.target.checked)"> 发送群消息 / 私聊 groupMessage</label>
        </div>
        <div v-if="effects.groupMessage" class="macro-box form-grid cols-2">
          <label>发送者 sender <input v-model="effects.groupMessage.sender"></label>
          <label>频道 <select v-model="effects.groupMessage.channel"><option v-for="ch in meta.groupChannels" :key="ch.id" :value="ch.id">{{ ch.label }}</option></select></label>
          <label class="span-2">内容 content <textarea v-model="effects.groupMessage.content" rows="2"></textarea></label>
          <label>红包金额 redPacketAmount（可选） <input type="number" v-model.number="effects.groupMessage.redPacketAmount" placeholder="不填则无"></label>
        </div>
        <div class="macro-row">
          <label class="check-line"><input type="checkbox" :checked="macroEnabled('socialPost')" @change="toggleMacro('socialPost', $event.target.checked)"> 发布动态 / 校园墙 socialPost</label>
        </div>
        <div v-if="effects.socialPost" class="macro-box form-grid cols-2">
          <label>作者 id authorId <input v-model="effects.socialPost.authorId" list="character-suggestions"></label>
          <label>作者名 authorName <input v-model="effects.socialPost.authorName"></label>
          <label>频道 <select v-model="effects.socialPost.channel"><option v-for="ch in meta.socialChannels" :key="ch.id" :value="ch.id">{{ ch.label }}</option></select></label>
          <label>话题标签 tag（可选） <input v-model="effects.socialPost.tag"></label>
          <label class="span-2">内容 content <textarea v-model="effects.socialPost.content" rows="2"></textarea></label>
        </div>
      </details>
    </div>
  `
}

/* ------------------------------------------------------------------ *
 * 主应用
 * ------------------------------------------------------------------ */

const app = createApp({
  components: { ConditionEditor, EffectsEditor },
  data() {
    return {
      loading: true,
      bootError: '',
      meta: null,
      events: [],
      suggestions: { flags: [], setFlags: [], strategyIds: [], keepsakeIds: [] },
      counts: {},
      diagnostics: { missing: [], duplicates: [], orphans: [] },

      tab: 'events',
      search: '',
      filterCategory: 'all',
      filterStage: 'all',
      filterCharacter: 'all',
      filterLocation: 'all',

      selectedId: null,
      currentEvent: null,
      currentCategory: '',
      originalSnapshot: '',
      isNew: false,
      saving: false,
      validating: false,
      validation: null,
      validationStale: false,
      validateSeq: 0,
      validateTimer: null,

      viewMode: 'form',
      jsonDraft: '',
      jsonError: '',

      previewOpen: false,
      previewLineIndex: 0,
      previewAtChoices: false,
      previewChoice: null,
      previewSpriteError: false,

      showNewDialog: false,
      newEvent: { id: '', title: '', category: 'story', stage: 'elementary' },
      newEventError: '',

      validateAllOpen: false,
      validateAllLoading: false,
      validateAllResult: null,

      routeSummaries: {},
      summariesDraft: {},
      originalSummariesSnapshot: '{}',
      selectedSummaryId: '',
      summariesIssues: [],
      summariesSaving: false,
      summariesValidationTimer: null,

      toast: null,
      toastTimer: null,
      lastSavedAt: ''
    }
  },

  computed: {
    filteredEvents() {
      const q = this.search.trim().toLowerCase()
      return this.events.filter((ev) => {
        if (this.filterCategory !== 'all' && ev.category !== this.filterCategory) return false
        if (this.filterStage !== 'all' && ev.stage !== this.filterStage) return false
        if (this.filterCharacter !== 'all' && !(ev.characters || []).includes(this.filterCharacter)) return false
        if (this.filterLocation !== 'all' && ev.location !== this.filterLocation) return false
        if (q && !(ev.searchLower || '').includes(q)) return false
        return true
      })
    },
    hasFilters() {
      return this.search.trim() !== '' || this.filterCategory !== 'all' || this.filterStage !== 'all' ||
        this.filterCharacter !== 'all' || this.filterLocation !== 'all'
    },
    currentDirty() {
      if (!this.currentEvent) return false
      if (this.isNew) return true
      return JSON.stringify(cleanEvent(this.currentEvent), null, 2) !== this.originalSnapshot
    },
    diagnosticsText() {
      const d = this.diagnostics
      const parts = []
      if (d.missing && d.missing.length) parts.push(`index.json 引用了不存在的事件文件：${d.missing.join('、')}`)
      if (d.duplicates && d.duplicates.length) parts.push(`index.json 中存在重复事件 id：${[...new Set(d.duplicates)].join('、')}`)
      if (d.orphans && d.orphans.length) parts.push(`content/events 中有未登记进 index.json 的文件：${d.orphans.join('、')}`)
      return parts.join('；')
    },
    speakerNameMap() {
      const map = {}
      for (const sp of this.meta?.speakers || []) map[sp.id] = sp.name
      return map
    },
    previewEvent() {
      if (!this.currentEvent) return { lines: [], choices: [] }
      return cleanEvent(this.currentEvent)
    },
    previewLine() {
      return this.previewEvent.lines?.[this.previewLineIndex] || { speakerId: '', speakerName: '', text: '' }
    },
    previewScene() {
      const event = this.previewEvent
      const lines = event.lines || []
      for (let i = Math.min(this.previewLineIndex, lines.length - 1); i >= 0; i -= 1) {
        if (lines[i]?.scene) return lines[i].scene
      }
      return event.sceneTag || ''
    },
    previewBg() {
      const event = this.previewEvent
      const stage = ['elementary', 'middle', 'high'].includes(event.stage) ? event.stage : 'middle'
      if (!event.location || event.location === 'classroom') return `/game-assets/bg-${stage}.jpg`
      const map = {
        library: 'bg-library.jpg',
        playground: 'bg-playground.jpg',
        club: 'bg-club-room.jpg',
        street: 'bg-street-shop.jpg',
        home: 'bg-home.jpg'
      }
      return `/game-assets/${map[event.location] || `bg-${stage}.jpg`}`
    },
    previewSpriteUrl() {
      const event = this.previewEvent
      const id = this.previewLine?.speakerId
      if (!id || id === 'narrator') return ''
      const stage = ['elementary', 'middle', 'high'].includes(event.stage) ? event.stage : 'middle'
      if (id === 'player') return `/game-assets/sprites/boy_${stage}.webp`
      if (id === 'lin_zhixia') {
        const name = stage === 'elementary' ? 'lin_zhixia_elementary' : stage === 'high' ? 'lin_zhixia_high' : 'lin_zhixia'
        return `/game-assets/sprites/${name}.webp`
      }
      if (id === 'lu_chenzhou') return `/game-assets/sprites/${stage === 'high' ? 'lu_chenzhou_high' : 'lu_chenzhou'}.webp`
      if (id === 'chen_ran') return `/game-assets/sprites/${stage === 'middle' ? 'chen_ran_middle' : 'chen_ran'}.webp`
      if (id === 'su_wanqing') return '/game-assets/sprites/su_wanqing.webp'
      if (['mom', 'dad', 'teacher'].includes(id)) return `/game-assets/sprites/${id}.webp`
      return ''
    },
    summaryKeys() {
      return Object.keys(this.summariesDraft || {})
    },
    selectedSummary() {
      return this.summariesDraft?.[this.selectedSummaryId] || null
    },
    summariesDirty() {
      return JSON.stringify(this.summariesDraft) !== this.originalSummariesSnapshot
    }
  },

  async mounted() {
    window.addEventListener('keydown', this.onKeydown)
    window.addEventListener('beforeunload', this.onBeforeUnload)
    await this.loadBootstrap(true)
  },
  beforeUnmount() {
    window.removeEventListener('keydown', this.onKeydown)
    window.removeEventListener('beforeunload', this.onBeforeUnload)
    if (this.validateTimer) clearTimeout(this.validateTimer)
    if (this.toastTimer) clearTimeout(this.toastTimer)
  },

  methods: {
    categoryColor(category) {
      return CATEGORY_COLORS[category] || '#7c8a80'
    },
    categoryLabel(category) {
      return CATEGORY_LABELS[category] || category || '未知'
    },
    stageLabel(stage) {
      return STAGE_LABELS[stage] || stage || '未知'
    },
    shortName(c) {
      return (c.name || '').replace(/（.*$/, '')
    },
    classmateName(id) {
      return this.meta?.classmates?.find((c) => c.id === id)?.name || id
    },
    lineTextLength(line) {
      return typeof line?.text === 'string' ? line.text.length : 0
    },
    resetFilters() {
      this.search = ''
      this.filterCategory = 'all'
      this.filterStage = 'all'
      this.filterCharacter = 'all'
      this.filterLocation = 'all'
    },
    showToast(message, type = 'ok') {
      this.toast = { message, type }
      if (this.toastTimer) clearTimeout(this.toastTimer)
      this.toastTimer = setTimeout(() => { this.toast = null }, 3200)
    },

    /* ---------------- 启动 / 刷新 ---------------- */

    async fetchBootstrap() {
      const res = await fetch('/api/bootstrap', { cache: 'no-store' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res.json()
    },
    async loadBootstrap(first = false) {
      if (first) {
        this.loading = true
        this.bootError = ''
      }
      try {
        const data = await this.fetchBootstrap()
        this.applyBootstrap(data, first)
        if (first && this.events.length > 0) {
          await this.selectEvent(this.events[0].id, { force: true, silent: true })
        }
      } catch (err) {
        if (first) this.bootError = err.message || String(err)
        else this.showToast('刷新失败：' + (err.message || err), 'error')
      } finally {
        if (first) this.loading = false
      }
    },
    applyBootstrap(data, first) {
      this.meta = data.meta
      this.events = (data.events || []).map((ev) => ({
        ...ev,
        searchLower: (ev.searchText || '').toLowerCase()
      }))
      this.suggestions = data.suggestions || { flags: [], setFlags: [], strategyIds: [], keepsakeIds: [] }
      this.counts = data.counts || {}
      this.diagnostics = data.diagnostics || { missing: [], duplicates: [], orphans: [] }
      if (first || (this.tab !== 'summaries' && !this.summariesDirty)) {
        this.routeSummaries = normalizeSummaries(data.routeSummaries || {})
        this.summariesDraft = clone(this.routeSummaries)
        this.originalSummariesSnapshot = JSON.stringify(this.summariesDraft)
        if (first) {
          const keys = Object.keys(this.summariesDraft)
          this.selectedSummaryId = keys.includes('lin_zhixia') ? 'lin_zhixia' : (keys[0] || '')
        }
      }
    },
    async refreshBootstrap() {
      try {
        const data = await this.fetchBootstrap()
        this.applyBootstrap(data, false)
        this.showToast('已刷新列表与元数据')
      } catch (err) {
        this.showToast('刷新失败：' + (err.message || err), 'error')
      }
    },
    reloadPage() {
      window.location.reload()
    },

    /* ---------------- 事件选择 / 载入 ---------------- */

    switchTab(target) {
      if (target === this.tab) return
      if (this.tab === 'events' && this.currentDirty) {
        if (!window.confirm('当前事件有未保存修改，确定放弃并离开？')) return
        this.discardCurrent()
      }
      if (this.tab === 'summaries' && this.summariesDirty) {
        if (!window.confirm('个人线文本有未保存修改，确定放弃并离开？')) return
        this.discardSummariesDraft()
      }
      this.tab = target
    },
    async selectEvent(id, options = {}) {
      const { force = false, silent = false } = options
      if (!force && this.currentEvent && this.currentEvent.id === id && !this.isNew) return
      if (!force && this.currentEvent && this.currentDirty) {
        if (!window.confirm('当前事件有未保存修改，确定放弃并切换？')) return
      }
      try {
        const res = await fetch(`/api/events/${encodeURIComponent(id)}`, { cache: 'no-store' })
        const data = await res.json()
        if (!res.ok || !data.ok) {
          this.showToast(data.message || `载入事件 ${id} 失败`, 'error')
          return
        }
        this.applyLoadedEvent(data.event, data.category)
        if (!silent && this.tab !== 'events') this.tab = 'events'
      } catch (err) {
        this.showToast('载入失败：' + (err.message || err), 'error')
      }
    },
    applyLoadedEvent(event, category) {
      this.stopPendingValidation()
      this.currentEvent = ensureForForm(event)
      this.originalSnapshot = JSON.stringify(cleanEvent(this.currentEvent), null, 2)
      this.selectedId = this.currentEvent.id
      this.currentCategory = category
      this.isNew = false
      this.viewMode = 'form'
      this.jsonDraft = ''
      this.jsonError = ''
      this.validation = null
      this.validationStale = false
      this.previewOpen = false
      this.previewChoice = null
      this.previewAtChoices = false
      this.previewLineIndex = 0
      this.scheduleValidate()
    },
    discardCurrent() {
      this.stopPendingValidation()
      this.currentEvent = null
      this.selectedId = null
      this.currentCategory = ''
      this.originalSnapshot = ''
      this.isNew = false
      this.validation = null
      this.validationStale = false
      this.jsonDraft = ''
      this.jsonError = ''
      this.viewMode = 'form'
      this.previewOpen = false
    },

    /* ---------------- 校验 ---------------- */

    stopPendingValidation() {
      if (this.validateTimer) clearTimeout(this.validateTimer)
      this.validateTimer = null
      this.validateSeq += 1
    },
    touch() {
      if (!this.currentEvent) return
      this.validationStale = true
      if (this.validateTimer) clearTimeout(this.validateTimer)
      this.validateTimer = setTimeout(() => { this.validateCurrentNow() }, 900)
    },
    scheduleValidate() {
      this.validationStale = true
      if (this.validateTimer) clearTimeout(this.validateTimer)
      this.validateTimer = setTimeout(() => { this.validateCurrentNow() }, 500)
    },
    async validateCurrentNow() {
      if (!this.currentEvent) return
      if (this.validateTimer) clearTimeout(this.validateTimer)
      this.validateTimer = null
      const seq = ++this.validateSeq
      this.validating = true
      try {
        const res = await fetch('/api/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event: cleanEvent(this.currentEvent),
            category: this.currentCategory,
            selfId: this.isNew ? null : this.selectedId
          })
        })
        const data = await res.json()
        if (seq !== this.validateSeq) return
        if (data.validation) {
          this.validation = data.validation
          this.validationStale = false
        } else if (!res.ok) {
          this.showToast(data.message || '校验失败', 'error')
        }
      } catch (err) {
        if (seq === this.validateSeq) this.showToast('校验请求失败：' + (err.message || err), 'error')
      } finally {
        if (seq === this.validateSeq) this.validating = false
      }
    },
    async runValidateAll() {
      if (this.currentDirty && !window.confirm('当前事件有未保存修改，校验全部不会包含未保存内容。继续？')) return
      this.validateAllOpen = true
      this.validateAllLoading = true
      this.validateAllResult = null
      try {
        const res = await fetch('/api/validate-all', { cache: 'no-store' })
        const data = await res.json()
        if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`)
        this.validateAllResult = data
      } catch (err) {
        this.validateAllOpen = false
        this.showToast('全量校验失败：' + (err.message || err), 'error')
      } finally {
        this.validateAllLoading = false
      }
    },
    async openEventFromValidateAll(id) {
      if (this.tab === 'summaries' && this.summariesDirty) {
        if (!window.confirm('个人线文本有未保存修改，确定离开？')) return
        this.discardSummariesDraft()
      }
      this.validateAllOpen = false
      this.tab = 'events'
      await this.selectEvent(id)
    },

    /* ---------------- 保存 / 删除 / 复制 ---------------- */

    async saveCurrent() {
      if (!this.currentEvent || this.saving) return
      if (this.viewMode === 'json') {
        if (!this.applyJson(true)) return
      }
      const event = cleanEvent(this.currentEvent)
      this.stopPendingValidation()
      this.saving = true
      try {
        const url = this.isNew ? '/api/events' : `/api/events/${encodeURIComponent(this.selectedId)}`
        const method = this.isNew ? 'POST' : 'PUT'
        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event, category: this.currentCategory })
        })
        const data = await res.json()
        if (!res.ok || !data.ok) {
          if (data.validation) {
            this.validation = data.validation
            this.validationStale = false
          }
          this.showToast(data.message || '保存失败', 'error')
          return
        }
        this.currentEvent = ensureForForm(data.event)
        this.originalSnapshot = JSON.stringify(cleanEvent(this.currentEvent), null, 2)
        this.selectedId = data.event.id
        this.currentCategory = data.category
        this.isNew = false
        this.validation = data.validation || null
        this.validationStale = false
        this.lastSavedAt = new Date().toLocaleTimeString()
        await this.refreshBootstrap()
        this.showToast(`已保存 ${data.event.id}${data.backup ? '（已自动备份旧版本）' : ''}`)
      } catch (err) {
        this.showToast('保存失败：' + (err.message || err), 'error')
      } finally {
        this.saving = false
      }
    },
    duplicateCurrent() {
      if (!this.currentEvent) return
      const copy = cleanEvent(this.currentEvent)
      const used = new Set(this.events.map((e) => e.id))
      let base = `${copy.id || 'event'}_copy`
      if (base.length > 58) base = base.slice(0, 58)
      let candidate = base
      let n = 2
      while (used.has(candidate)) {
        candidate = `${base}_${n}`
        n += 1
      }
      copy.id = candidate
      copy.title = `${copy.title || '事件'}（副本）`
      this.currentEvent = ensureForForm(copy)
      this.currentCategory = this.currentCategory || 'events'
      this.isNew = true
      this.selectedId = null
      this.originalSnapshot = ''
      this.viewMode = 'form'
      this.jsonDraft = ''
      this.jsonError = ''
      this.validation = null
      this.validationStale = true
      this.closePreview()
      this.scheduleValidate()
      this.showToast('已生成副本草稿，保存后才会写入磁盘')
    },
    async deleteCurrent() {
      if (!this.currentEvent || this.isNew) return
      const id = this.currentEvent.id
      if (!window.confirm(`确定删除事件「${this.currentEvent.title || id}」？\n旧版本会备份到 content/.backups/，但文件会从 index 和目录中移除。`)) return
      try {
        const res = await fetch(`/api/events/${encodeURIComponent(id)}`, { method: 'DELETE' })
        const data = await res.json()
        if (!res.ok || !data.ok) {
          this.showToast(data.message || '删除失败', 'error')
          return
        }
        this.discardCurrent()
        await this.refreshBootstrap()
        if (this.events.length > 0) await this.selectEvent(this.events[0].id, { force: true, silent: true })
        this.showToast(`已删除 ${id}（旧版本已备份）`)
      } catch (err) {
        this.showToast('删除失败：' + (err.message || err), 'error')
      }
    },

    /* ---------------- 基本信息 / 条件 / 选项 ---------------- */

    onSpeakerChange(line) {
      line.speakerName = this.speakerNameMap[line.speakerId] || line.speakerName || ''
    },
    choiceHasCondition(choice) {
      return isPlainObject(choice.condition)
    },
    toggleChoiceCondition(choice, checked) {
      if (checked) choice.condition = {}
      else delete choice.condition
    },

    addLine() {
      this.currentEvent.lines.push({ speakerId: 'narrator', speakerName: '旁白', text: '' })
      this.touch()
    },
    addSceneBreak() {
      this.currentEvent.lines.push({ speakerId: 'narrator', speakerName: '旁白', scene: '新分场', text: '' })
      this.touch()
    },
    moveLine(index, delta) {
      const target = index + delta
      const lines = this.currentEvent.lines
      if (target < 0 || target >= lines.length) return
      const [item] = lines.splice(index, 1)
      lines.splice(target, 0, item)
      this.touch()
    },
    duplicateLine(index) {
      const line = clone(this.currentEvent.lines[index])
      this.currentEvent.lines.splice(index + 1, 0, line)
      this.touch()
    },
    removeLine(index) {
      const line = this.currentEvent.lines[index]
      if (line && line.text && !window.confirm('确定删除这句台词？')) return
      this.currentEvent.lines.splice(index, 1)
      this.touch()
    },
    addChoice() {
      const used = new Set(this.currentEvent.choices.map((c) => c && c.id))
      let n = 1
      while (used.has(`c${n}`)) n += 1
      this.currentEvent.choices.push({
        id: `c${n}`,
        label: '',
        hint: '',
        resultText: '',
        effects: {}
      })
      this.touch()
    },
    moveChoice(index, delta) {
      const target = index + delta
      const choices = this.currentEvent.choices
      if (target < 0 || target >= choices.length) return
      const [item] = choices.splice(index, 1)
      choices.splice(target, 0, item)
      this.touch()
    },
    removeChoice(index) {
      const choice = this.currentEvent.choices[index]
      if (choice && (choice.label || choice.resultText) && !window.confirm('确定删除这个选项？')) return
      this.currentEvent.choices.splice(index, 1)
      this.touch()
    },
    effectPreview(effects) {
      if (!isPlainObject(effects)) return '无结算'
      const parts = []
      const labelOf = (list, id) => list?.find((x) => x.id === id)?.label || id
      if (isPlainObject(effects.affinity)) {
        for (const [id, v] of Object.entries(effects.affinity)) {
          if (typeof v === 'number') parts.push(`${this.classmateName(id)} ${v >= 0 ? '+' : ''}${v}`)
        }
      }
      if (isPlainObject(effects.stats)) {
        for (const [k, v] of Object.entries(effects.stats)) {
          if (typeof v === 'number') parts.push(`${labelOf(this.meta?.stats, k)} ${v >= 0 ? '+' : ''}${v}`)
        }
      }
      if (isPlainObject(effects.vitals)) {
        for (const [k, v] of Object.entries(effects.vitals)) {
          if (typeof v === 'number') parts.push(`${labelOf(this.meta?.vitals, k)} ${v >= 0 ? '+' : ''}${v}`)
        }
      }
      if (isPlainObject(effects.mastery)) {
        for (const [k, v] of Object.entries(effects.mastery)) {
          if (typeof v === 'number') parts.push(`${labelOf(this.meta?.subjects, k)} ${v >= 0 ? '+' : ''}${v}`)
        }
      }
      for (const key of ['money', 'motivation', 'enthusiasm', 'trust', 'parentBond']) {
        if (typeof effects[key] === 'number') {
          const name = { money: '零花钱', motivation: '动力', enthusiasm: '热情', trust: '信任', parentBond: '亲子' }[key]
          parts.push(`${name} ${effects[key] >= 0 ? '+' : ''}${effects[key]}`)
        }
      }
      if (effects.setFlag) parts.push(`flag ${effects.setFlag}`)
      if (effects.clearFlag) parts.push(`清除 ${effects.clearFlag}`)
      if (effects.grantKeepsake) parts.push(`获得 ${effects.grantKeepsake}`)
      if (effects.unlockStrategyId) parts.push(`解锁策略 ${effects.unlockStrategyId}`)
      if (effects.promptConfessionId) parts.push(`表白 ${this.classmateName(effects.promptConfessionId)}`)
      if (effects.setRouteStage) parts.push(`推进 ${this.classmateName(effects.setRouteStage.classmateId)} 第${effects.setRouteStage.stage}幕`)
      if (effects.setRelationMode) parts.push(`关系→${effects.setRelationMode.mode}`)
      if (effects.groupMessage) parts.push('发送消息')
      if (effects.socialPost) parts.push('发布动态')
      return parts.length ? parts.join(' · ') : '无结算效果'
    },

    /* ---------------- 新建草稿 ---------------- */

    makeNewId(category) {
      const prefix = category === 'story' ? 'story_new_' : category === 'routes' ? 'route_new_' : 'evt_new_'
      const used = new Set(this.events.map((e) => e.id))
      if (this.currentEvent?.id) used.add(this.currentEvent.id)
      let n = 1
      while (used.has(`${prefix}${n}`)) n += 1
      return `${prefix}${n}`
    },
    openNewDialog() {
      if (this.currentDirty && !window.confirm('当前事件有未保存修改，确定放弃并新建？')) return
      this.newEvent = {
        id: this.makeNewId('story'),
        title: '',
        category: 'story',
        stage: 'elementary'
      }
      this.newEventError = ''
      this.showNewDialog = true
    },
    onNewCategoryChange() {
      this.newEvent.id = this.makeNewId(this.newEvent.category)
    },
    createNewEvent() {
      const { id, title, category, stage } = this.newEvent
      if (!/^[a-z][a-z0-9_]{2,63}$/.test(id)) {
        this.newEventError = '事件 ID 只能由小写字母、数字和下划线组成，以字母开头，长度 3–64。'
        return
      }
      if (this.events.some((e) => e.id === id)) {
        this.newEventError = `事件 ID "${id}" 已存在，请换一个。`
        return
      }
      if (!title.trim()) {
        this.newEventError = '请填写标题。'
        return
      }
      this.stopPendingValidation()
      this.currentEvent = ensureForForm(buildNewEvent(id, title.trim(), category, stage))
      this.currentCategory = category
      this.isNew = true
      this.selectedId = null
      this.originalSnapshot = ''
      this.viewMode = 'form'
      this.jsonDraft = ''
      this.jsonError = ''
      this.validation = null
      this.validationStale = true
      this.showNewDialog = false
      this.tab = 'events'
      this.previewOpen = false
      this.scheduleValidate()
      this.showToast('已创建草稿，填写完成后保存即可写入文件')
    },

    /* ---------------- JSON 源码 ---------------- */

    switchView(mode) {
      if (mode === this.viewMode) return
      if (mode === 'json') {
        this.jsonDraft = JSON.stringify(cleanEvent(this.currentEvent), null, 2)
        this.jsonError = ''
        this.viewMode = 'json'
        return
      }
      const formatted = JSON.stringify(cleanEvent(this.currentEvent), null, 2)
      if (this.jsonDraft.trim() !== formatted.trim() || this.jsonError) {
        if (!this.applyJson(true)) return
      }
      this.viewMode = 'form'
    },
    applyJson(silent = false) {
      this.jsonError = ''
      try {
        const parsed = JSON.parse(this.jsonDraft)
        if (!isPlainObject(parsed)) throw new Error('顶层必须是 JSON 对象')
        if (!this.isNew && parsed.id !== this.selectedId) {
          throw new Error(`已有事件不能修改 id（当前 ${this.selectedId}，JSON 中为 ${parsed.id}）。如需新 id，请用“另存为副本”。`)
        }
        this.currentEvent = ensureForForm(parsed)
        this.viewMode = 'form'
        this.jsonDraft = ''
        this.scheduleValidate()
        if (!silent) this.showToast('JSON 已应用到表单，记得保存')
        return true
      } catch (err) {
        this.jsonError = 'JSON 解析失败：' + (err.message || err)
        if (!silent) this.showToast(this.jsonError, 'error')
        return false
      }
    },
    resetJsonDraft() {
      this.jsonDraft = JSON.stringify(cleanEvent(this.currentEvent), null, 2)
      this.jsonError = ''
      this.showToast('已从当前表单重新生成 JSON')
    },
    async copyJson() {
      try {
        await navigator.clipboard.writeText(this.jsonDraft)
        this.showToast('JSON 已复制到剪贴板')
      } catch {
        this.showToast('复制失败，请手动选择文本复制', 'error')
      }
    },

    /* ---------------- 预览 ---------------- */

    openPreview() {
      if (!this.currentEvent) return
      this.restartPreview()
      this.previewOpen = true
    },
    restartPreview() {
      this.previewLineIndex = 0
      this.previewAtChoices = false
      this.previewChoice = null
      this.previewSpriteError = false
    },
    closePreview() {
      this.previewOpen = false
    },
    previewText(text) {
      return typeof text === 'string' ? text.replace(/\{player\}/g, '周叙') : ''
    },
    previewAdvance() {
      if (this.previewChoice || this.previewAtChoices) return
      const lines = this.previewEvent.lines || []
      if (this.previewLineIndex + 1 < lines.length) {
        this.previewLineIndex += 1
        this.previewSpriteError = false
      } else {
        this.previewAtChoices = true
        this.previewSpriteError = false
      }
    },
    previewPickChoice(choice) {
      this.previewChoice = choice
    },
    previewFinish() {
      this.previewOpen = false
    },

    /* ---------------- 个人线文本 ---------------- */

    selectSummary(id) {
      if (id === this.selectedSummaryId) return
      this.selectedSummaryId = id
      this.summariesIssues = []
    },
    touchSummaries() {
      this.summariesIssues = []
    },
    discardSummariesDraft() {
      try {
        this.summariesDraft = JSON.parse(this.originalSummariesSnapshot || '{}')
      } catch {
        this.summariesDraft = clone(this.routeSummaries)
      }
      this.summariesIssues = []
    },
    async saveSummaries() {
      if (this.summariesSaving) return
      this.summariesSaving = true
      this.summariesIssues = []
      try {
        const res = await fetch('/api/route-summaries', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ summaries: this.summariesDraft })
        })
        const data = await res.json()
        if (!res.ok || !data.ok) {
          if (data.validation?.issues) this.summariesIssues = data.validation.issues
          this.showToast(data.message || '保存失败', 'error')
          return
        }
        this.routeSummaries = normalizeSummaries(data.summaries)
        this.summariesDraft = clone(this.routeSummaries)
        this.originalSummariesSnapshot = JSON.stringify(this.summariesDraft)
        this.lastSavedAt = new Date().toLocaleTimeString()
        this.showToast(`个人线文本已保存${data.backup ? '（已自动备份旧版本）' : ''}`)
        await this.refreshBootstrap()
      } catch (err) {
        this.showToast('保存失败：' + (err.message || err), 'error')
      } finally {
        this.summariesSaving = false
      }
    },

    /* ---------------- 快捷键 / 离开提醒 ---------------- */

    onKeydown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        if (this.tab === 'events' && this.currentEvent) this.saveCurrent()
        else if (this.tab === 'summaries') this.saveSummaries()
        return
      }
      if (e.key === 'Escape') {
        if (this.previewOpen) this.closePreview()
        else if (this.showNewDialog) this.showNewDialog = false
        else if (this.validateAllOpen) this.validateAllOpen = false
      }
    },
    onBeforeUnload(e) {
      if (this.currentDirty || this.summariesDirty) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
  }
})

app.mount('#app')
