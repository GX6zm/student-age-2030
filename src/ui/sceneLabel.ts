import type { EventDef } from '../types/game'

/**
 * AVG 界面上方场景标签显示的文案。
 * 一章会切成 3–6 场：每场第一句台词带 scene，后面的句子沿用当前场
 * （所以要往回找到最近一个带 scene 的句子，而不是退回事件默认场景）；
 * 整章第一句之前没有场次标签时，退回事件本身的 sceneTag。
 */
export function resolveSceneLabel(
  event: Pick<EventDef, 'sceneTag'> | null | undefined,
  lines: ReadonlyArray<{ scene?: string }> | null | undefined,
  lineIndex: number
): string {
  if (lines && lines.length > 0) {
    const start = Math.min(Math.max(lineIndex, 0), lines.length - 1)
    for (let i = start; i >= 0; i--) {
      const scene = lines[i]?.scene
      if (scene) return scene
    }
  }
  return event?.sceneTag ?? ''
}
