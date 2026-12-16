import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newGame, advance, resolve, localJudge, makeInvitation, parseInvitation } from '../src/engine.js'
import { sceneAt } from '../src/story.js'
import { parseJudge, judgeTurn } from '../src/provider.js'

const say = (text) => ({ kind: 'say', text })
const help = { kind: 'help', text: 'Giúp đỡ' }
const space = { kind: 'space', text: 'Cho cô ấy nghỉ' }
const turn = (g, a) => resolve(g, a, localJudge(g, a))
const play = (g, a) => advance(turn(g, a))
const close = () => ({
  ...newGame(2),
  stats: { attraction: 65, trust: 70, guard: 35, annoyance: 0, energy: 68 },
})

test('28 encounters, bounded stats and a definitive ending even when passive', () => {
  let g = newGame()
  assert.equal(g.stats.guard, 75)
  const lines = new Set()
  for (let i = 0; i < 28; i++) {
    assert.equal(g.slot, i)
    assert.equal(g.ending, null)
    lines.add(sceneAt(g).line)
    g = play(g, space)
    for (const n of Object.values(g.stats)) assert(n >= 0 && n <= 100)
  }
  assert.equal(lines.size, 28)
  assert.equal(g.ending, 'timeout')
  assert.equal(play(g, help), g)
})
test('thresholds are inclusive, invitation must match schedule, current time and interests', () => {
  const g = close()
  for (const [name, value] of [
    ['trust', 69.99],
    ['guard', 35.01],
    ['attraction', 64.99],
  ]) {
    assert.equal(turn({ ...g, stats: { ...g.stats, [name]: value } }, makeInvitation(0, 2)).ending, null)
  }
  for (const plan of [0, 1, 2, 3])
    for (const date of [0, 1, 2, 3]) {
      assert.equal(turn(g, makeInvitation(plan, date)).ending, plan < 2 && date === 2 ? 'date' : null)
    }
  assert.equal(turn({ ...g, slot: 26 }, makeInvitation(0, 2)).ending, null)
  assert.equal(turn({ ...g, slot: 26, free: 3 }, makeInvitation(0, 3)).ending, 'date')
})
test('winning playthrough with real choices for either calendar', () => {
  for (const free of [2, 3]) {
    let g = newGame(free)
    for (const a of [
      help,
      'Ảnh phim à?',
      space,
      'Tớ muốn xem ảnh',
      help,
      help,
      'Mugi có vẻ thích yên tĩnh',
      'Tớ thích trà rang',
      'Chúc cậu may mắn',
      'Ảnh cuối chụp ở đâu?',
      help,
      'Tớ cũng thích triển lãm ảnh',
      space,
      help,
      space,
      'Để tớ nhớ lịch nhé',
      space,
      'Tớ không thích đám đông người',
      help,
      'Bưu thiếp sân ga nhé',
    ]) {
      g = play(g, typeof a === 'string' ? say(a) : a)
      assert.equal(g.ending, null)
    }
    assert.equal(turn(g, makeInvitation(1, free)).ending, 'date')
  }
})
test('two rushed proposals, pushiness or annoyance threshold end the game', () => {
  assert.equal(play(play(newGame(), makeInvitation(0, 2)), makeInvitation(0, 2)).ending, 'blocked')
  const g = newGame()
  const a = turn(g, say('Trả lời ngay!!!'))
  assert(a.stats.guard > 85 && a.stats.annoyance > 25)
  assert.equal(turn(advance(a), say('rep ngay!')).ending, 'blocked')
  for (const [name, start] of [
    ['annoyance', 50],
    ['guard', 81],
  ]) {
    const s = close()
    s.stats[name] = start
    assert.equal(turn(s, say('a'.repeat(78))).ending, 'blocked')
  }
})
test('memory is persistent, detects changed preferences and forgotten details', () => {
  const g = play(newGame(), say('Mình thích cà phê'))
  assert(g.log[0].judge.memory_extracted)
  assert(turn(g, say('Mình ghét cà phê')).stats.trust <= g.stats.trust - 20)
  assert(turn(g, say('Tớ thích trà')).stats.trust >= g.stats.trust)
  const day = play({ ...g, slot: 7 }, say('Hojicha không đường nhé'))
  assert(turn(day, say('Cậu thích cà phê mà nhỉ?')).stats.trust < day.stats.trust - 19)
  const h = play(newGame(), say('Tớ tên là Minh'))
  assert(turn(h, say('Tớ tên Tuấn')).stats.trust < h.stats.trust - 19)
})
test('recalling the same memory twice is costly', () => {
  const pin = { slot: 0, id: 0, text: sceneAt(newGame()).line }
  const g = { ...newGame(), pins: [pin], slot: 7, stats: close().stats }
  const a = { ...say('Cậu nhớ món latte của tớ đấy'), pin: 0 }
  const h = turn(g, a)
  assert(h.stats.trust > g.stats.trust)
  const i = { ...advance(h), slot: 9, stats: g.stats }
  assert(turn(i, { ...say('Hôm nọ cậu nhắc đến latte'), pin: 0 }).stats.trust < i.stats.trust)
})
test('free-text invitations parse actual time, not the weekday or an unrelated statement', () => {
  assert.equal(parseInvitation('Tớ cũng thích triển lãm ảnh'), null)
  assert.equal(parseInvitation('Cậu có hay đi chụp ảnh không?'), null)
  assert.deepEqual(parseInvitation('Thứ 7 16h mình đi dạo nhé?'), { plan: 0, date: 0 })
  assert.equal(turn(close(), say('Chủ nhật 16:00, đi triển lãm với tớ nhé?')).ending, 'date')
  assert.equal(turn(close(), say('Chủ nhật 16:30, đi dạo nhé?')).ending, null)
})
test('strict JSON, limited provider rewards, malformed response falls back locally', async (t) => {
  const g = newGame(),
    a = say('Latte như thường nhé'),
    base = localJudge(g, a).judge
  assert.deepEqual(parseJudge(JSON.stringify(base)), base)
  for (const value of [
    {},
    { ...base, expression: 'angry' },
    { ...base, win: true },
    { ...base, stat_deltas: { trust: 2 } },
  ])
    assert.throws(() => parseJudge(JSON.stringify(value)))
  const signal = new AbortController().signal
  const mock = t.mock.method(globalThis, 'fetch', async (url, opts) => {
    const payload = JSON.stringify({ ...base, stat_deltas: { ...base.stat_deltas, trust: 999 } })
    if (url.includes('googleapis')) {
      assert(JSON.parse(opts.body).generationConfig.responseJsonSchema)
      return Response.json({ candidates: [{ content: { parts: [{ text: payload }] } }] })
    }
    assert(JSON.parse(opts.body).response_format.json_schema.strict)
    return Response.json({ choices: [{ message: { content: payload } }] })
  })
  for (const provider of ['openai', 'gemini']) {
    const out = await judgeTurn(g, a, { provider, key: 'test' }, signal)
    assert.equal(out.judge.stat_deltas.trust, base.stat_deltas.trust + 2)
    assert(!out.win)
  }
  mock.mock.mockImplementation(async () => Response.json({}))
  const r = await judgeTurn(g, a, { provider: 'openai', key: 'test' }, signal)
  assert.deepEqual(r.judge, base)
  assert(r.fallback)
})
