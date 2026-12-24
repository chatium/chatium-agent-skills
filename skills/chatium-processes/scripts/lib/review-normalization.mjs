import { requireYaml } from './yaml.mjs'

// Free text remains authoritative. Omit only implementation anchors, never
// destinations, audience, trigger, timing, conditions, prices or outcomes.
export function methodologyContent(file, slug) {
  if (file.path === slug + '/PLAN.md') {
    const content = reviewPlan(file.content).replace(/(?<![\w./:-])(?:[\w.-]+\/)+(?:[\w.-]+\.(?:tsx?|jsx?|vue|mjs|table\.ts|agent\.json))(?=[\s\x60|),;]|$)/gu, '<исходник>')
    return { ...file, content }
  }
  if (file.path !== slug + '/process.yaml') return file
  const yaml = requireYaml()
  const doc = yaml.parseDocument(file.content)
  if (doc.errors.length || !yaml.isMap(doc.contents)) return file
  for (const [section, keys] of [['nodes', ['source', 'agentId', 'creativeRef']], ['links', ['via']]]) {
    const list = doc.get(section)
    if (!yaml.isSeq(list)) continue
    for (const item of list.items) {
      if (!yaml.isMap(item)) continue
      for (const key of keys) {
        const value = item.get(key, true)
        if (yaml.isScalar(value) && !value.anchor) item.delete(key)
      }
    }
  }
  return { ...file, content: doc.toString({ lineWidth: 0 }) }
}

// Administrative progress must not invalidate a semantic review. Normalize
// only fields whose runtime contract is checked separately by check/decisions.
export function reviewPlan(content) {
  let approvals = false, ownerTodos = false, task = false
  return content.split('\n').flatMap(line => {
    const heading = /^##\s+(.+?)\s*\r?$/u.exec(line)
    if (heading) {
      approvals = heading[1] === 'Согласования'
      ownerTodos = heading[1] === 'Нужно от вас'
      task = false
    }
    if (/^- \[[xX ]\] T\d+\s/u.test(line)) task = true
    if (approvals && /^- (?:План|Запуск|Строим):\s*(?:не\s+)?согласован(?:о|а)?(?:\s+(?:\d{2}\.\d{2}(?:\.\d{4})?|\d{4}-\d{2}-\d{2}))?\s*$/iu.test(line)) return []
    if (task && /^[ \t]+- Рабочие задачи:/u.test(line)) return []
    return [line.replace(ownerTodos ? /^- \[[xX ]\] /u : /^- \[[xX ]\] (T\d+)/u,
      ownerTodos ? '- [ ] ' : '- [ ] $1')]
  }).join('\n')
}

// Task criteria can contain the only recorded business condition for a page or
// message. Keep them in the review input; reviewPlan removes bookkeeping only.
export function reviewCreativePlan(content) {
  return reviewPlan(content)
}

export function reviewWorkspace(content) {
  let value
  try { value = JSON.parse(content) } catch { return content }
  if (typeof value?.config?.mailings?.testOnly === 'boolean') {
    value.config.mailings.testOnly = '<launch toggle checked separately>'
    return JSON.stringify(value)
  }
  return content
}
