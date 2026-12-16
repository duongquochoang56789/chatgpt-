import { sceneAt, dates, outings, dateOpen } from './story.js'

export const statNames = ['attraction', 'trust', 'guard', 'annoyance']
export const clamp = (n, min = 0, max = 100) => Math.min(max, Math.max(min, n))
export const normalize = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9:]+/g, ' ')
    .trim()

export function newGame(free = 2 + Math.floor(Math.random() * 2)) {
  return {
    slot: 0,
    free,
    stats: { attraction: 18, trust: 20, guard: 75, annoyance: 5, energy: 56 },
    observed: false,
    log: [],
    pins: [],
    result: null,
    ending: null,
  }
}

export function advance(state) {
  if (!state.result || state.ending || state.slot >= 27) return state
  const next = { ...state, slot: state.slot + 1, result: null, observed: false }
  const { energy } = sceneAt(next)
  const s = state.stats
  next.stats = {
    ...s,
    energy: clamp(energy - s.annoyance * 0.18 + (s.energy - 50) * 0.06),
    annoyance: clamp(s.annoyance - (next.slot % 4 === 0 ? 6 : 1)),
  }
  return next
}

export function parseInvitation(raw) {
  const text = normalize(raw)
  const dateDay = /chu nhat|sunday|\bcn\b/.test(text)
    ? 2
    : /thu (bay|7)|saturday|\bt7\b/.test(text)
      ? 0
      : -1
  const clock = text.replace(/thu 7|\bt7\b/g, '')
  const hour = /\b(19|7)(h(00)?|:00| gio| pm|\b)/.test(clock)
    ? 1
    : /\b(16|4)(h(00)?|:00| gio| pm|\b)/.test(clock)
      ? 0
      : -1
  const exactHour = !/\d+[:h](?!00)\d\d|gio (ruoi|[1-9])|\b(4|7)(h| gio)? (sang|am)/.test(clock)
  const plan = [
    /ven song|bo song|doc song|di dao|river|walk/,
    /trien lam|xem anh|gallery|exhibit/,
    /karaoke/,
    /do nuong|bbq/,
  ].findIndex((r) => r.test(text))
  const invite =
    /hen ho|hen voi|hen nhau|hen cau|moi (cau|ban|em)|di choi|di cung (to|minh|anh)|di voi (to|minh|anh)|date with|go out|would you like to/.test(
      text,
    )
  const suggest = /\bdi\b|nhe|nha$|cung nhau|muon xem|shall we|let s/.test(text)
  if (/khong (muon )?(di|hen|moi)|dung (di|hen)/.test(text) || (!invite && !(plan >= 0 && suggest)))
    return null
  return { plan, date: hour < 0 || dateDay < 0 || !exactHour ? -1 : dateDay + hour }
}
export function makeInvitation(plan, date) {
  return {
    kind: 'ask',
    plan,
    date,
    text:
      dates[date].replace(' · ', ' lúc ') + ', cậu muốn cùng tớ ' + outings[plan].toLowerCase() + ' không?',
  }
}

const favorAnswers = {
  0: 'Ôi, suýt nữa thì vỡ hết! Cảm ơn cậu. Để tớ cất khay đã nhé.',
  5: 'Cậu mang cốc ra tận đây à? May quá, tớ sắp hết cốc sạch rồi.',
  13: 'Cảm ơn cậu, cuối cùng cũng qua được cửa. Đúng là tớ tham mang quá nhiều sách.',
  22: 'Hojicha không đường à? Đúng vị tớ thích. Cảm ơn cậu nhé.',
}
const preferenceTopics = [
  ['cà phê', /ca phe|cafe|coffee|latte/],
  ['trà', /\btra\b|hojicha|\btea\b/],
  ['mèo', /\bmeo\b|\bcat(s)?\b|mugi/],
  ['ảnh', /anh phim|nhiep anh|chup anh|photograph/],
  ['đám đông', /dong nguoi|dam dong|crowds/],
  ['karaoke', /karaoke/],
  ['sách', /sach|books/],
  ['âm nhạc', /nhac|music/],
  ['chó', /\bcho\b|\bdogs?\b/],
]
function extractFact(t) {
  const name = t.match(
    /(?:^(?:to|minh|toi|anh) (?:ten(?: la)?|la)|my name is) ([a-z]{2,14})(?:$| (?:nhe|day|con cau|rat vui))/,
  )
  if (name) return { field: 'tên', value: name[1] }
  const pref = t.match(
    /(?:^| )(?:to|minh|toi|anh|i) (?:rat |cung |khong he )?(thich|yeu|me|ghet|khong thich|khong uong|khong the uong|hate|like|love|dislike|don t like|do not like) (.+)/,
  )
  if (!pref) return null
  const topic = preferenceTopics.find(([, r]) => r.test(pref[2]))
  if (topic)
    return {
      field: topic[0],
      value: /ghet|khong|hate|dislike|n t|not/.test(pref[1]) ? 'không thích' : 'thích',
    }
  const other = pref[2].split(/ nhung | vi | va /)[0]
  if (other.length > 1 && other.length < 32)
    return {
      field: other,
      value: /ghet|khong|hate|dislike|n t|not/.test(pref[1]) ? 'không thích' : 'thích',
    }
  return null
}
function forgetsHana(s, t) {
  const seen = (i) => s.log.some((e) => e.slot === i)
  const looked = (i) => s.log.some((e) => e.slot === i && e.observed)
  return (
    (seen(7) &&
      /(?:cau|hana|em) (?:rat )?(?:thich|hay uong) (?:ca phe|latte)|cau (?:ghet|khong thich) (?:tra|hojicha)|cau thich uong gi|you love coffee/.test(
        t,
      )) ||
    ((looked(6) || seen(18)) &&
      /(?:ten (?:con )?meo|meo ten|no ten) (?:la )?(?!mugi)\w+|mugi la (?:con )?cho/.test(t)) ||
    (seen(15) &&
      (/cau ranh (?:hom nao|luc nao|khi nao|may gio)|quen lich|cau ranh thu bay/.test(t) ||
        (t.includes('cau ranh chu nhat') &&
          (s.free === 2 ? /19:|19h|7 gio toi/ : /16:|16h|4 gio chieu/).test(t)))) ||
    (seen(3) && /cau (?:ghet|khong thich) (?:chup anh|anh phim)|cau thich chup gi/.test(t))
  )
}

const cues = {
  neutral: 'Hana khẽ gật đầu, bàn tay thả lỏng.',
  slight_blush: 'Hai má cô ửng hồng. Cô đưa tay vén tóc ra sau tai.',
  guarded: 'Ánh mắt cô chợt lảng đi. Cô lùi lại nửa bước.',
  amused: 'Đôi mắt cô cong lên, cố nén một tiếng cười.',
  annoyed: 'Hana cau mày, môi mím chặt.',
  tired: 'Cô chớp mắt chậm và khẽ xoa thái dương.',
  warm_smile: 'Ánh mắt cô dịu lại. Một nụ cười nở trên môi.',
}
const nightCues = {
  neutral: 'Tin nhắn đến sau một khoảng lặng.',
  slight_blush: 'Một nhãn dán đỏ mặt xuất hiện rồi biến mất.',
  guarded: 'Dấu ba chấm hiện lên rồi tắt đến vài lần.',
  amused: 'Cô gửi liền hai nhãn dán mèo cười.',
  annoyed: 'Đã xem. Một lúc lâu sau mới có hồi âm.',
  tired: 'Một tin nhắn rất ngắn trước khi cô tắt máy.',
  warm_smile: 'Cô trả lời ngay, kèm một bông hoa nhỏ.',
}
const deltas = (...values) => Object.fromEntries(statNames.map((k, i) => [k, values[i]]))
export function localJudge(state, action) {
  const { stats: s, slot, log } = state
  const sc = sceneAt(state)
  const { kind, text, pin } = action
  const t = normalize(text)
  const fact = kind === 'say' ? extractFact(t) : null
  const previous = fact && log.find((e) => e.fact?.field === fact.field)
  const personal = fact && previous?.fact.value && previous.fact.value !== fact.value
  const busy = sc.busy || s.energy < 40
  const night = sc.place === 'night'
  const last = log.at(-1)
  const repeated = log.some((e) => kind === 'say' && e.kind === 'say' && normalize(e.text) === t)
  const pressed =
    /tra loi (ngay|di|mau)|sao (cau )?(khong|ko|chua) (rep|tra loi)|can cau|dung bo|bat buoc|phai (di|tra loi)|yeu (anh|to|minh) di|rep (ngay|di)|ngu ngoc|do dien|bien di|im di|reply now|need you|answer me|idiot|shut up/.test(
      t,
    ) || /[!?]{3}/.test(text)
  const invitation = kind === 'ask' ? action : kind === 'say' ? parseInvitation(text) : null
  const recall = state.pins.find((p) => p.id === pin)
  const memory = fact ? 'Bạn · ' + fact.field + ' → ' + fact.value : ''
  function verdict(reason, expression, reply, changes, locked = true, win = false) {
    const offset =
      { warm_smile: -260, amused: -170, guarded: 520, annoyed: 960, tired: 410, slight_blush: 320 }[
        expression
      ] || 0
    const delay = 760 + (night ? 440 : 0) + offset + (busy ? 170 : 0) + s.guard * 4
    return {
      reason,
      fact,
      locked,
      win,
      judge: {
        reply_text: reply,
        subtext_cue: (night ? nightCues : cues)[expression],
        expression,
        stat_deltas: deltas(...changes),
        memory_extracted: memory,
        reply_delay_ms: Math.round(kind === 'space' ? 620 : delay),
      },
    }
  }
  if (personal || (kind === 'say' && forgetsHana(state, t))) {
    return verdict(
      'Ký ức mâu thuẫn' + (personal ? ' · ' + previous.judge.memory_extracted : ' với lời Hana'),
      'guarded',
      personal ? 'Ơ… tớ nhớ lần trước cậu nói khác mà.' : 'Tớ đã kể với cậu rồi mà. Chắc cậu quên mất.',
      [-6, -21, 10, 13],
    )
  }
  if (pressed || (busy && text.length > 72) || text.length > 210) {
    return verdict(
      pressed ? 'Gây sức ép' : 'Quá dài so với sức của Hana',
      'annoyed',
      pressed ? 'Cậu đừng ép tớ trả lời như thế.' : 'Tớ không theo kịp đâu. Để lúc khác đi.',
      [-5, -7, busy ? 14 : 10, busy ? 30 : 23],
    )
  }
  if (invitation) {
    const ready = s.trust >= 70 && s.attraction >= 65 && s.guard <= 35
    const { plan, date } = invitation
    if (!ready)
      return verdict(
        'Ngỏ lời trước khi đủ thân',
        'guarded',
        s.guard > 60
          ? 'Mình vẫn chưa biết nhau nhiều đến thế đâu.'
          : 'Cho tớ thêm chút thời gian được không?',
        [-5, -6, 12, 15],
      )
    if (date < 0 || plan < 0)
      return verdict(
        'Thiếu lịch hoặc địa điểm',
        'neutral',
        'Cụ thể là lúc nào, và đi đâu cơ?',
        [0, 0, 2, 2],
      )
    if (date !== state.free || !dateOpen(slot, date))
      return verdict(
        'Lịch không phù hợp',
        'tired',
        dateOpen(slot, date) ? 'Giờ đó tớ bận rồi. Tiếc thật.' : 'Nhưng giờ đó qua rồi mà…',
        [-2, -5, 4, 6],
      )
    if (![0, 1].includes(plan))
      return verdict(
        'Không hợp sở thích',
        'guarded',
        'Chỗ đó đông và ồn lắm. Chắc tớ xin phép không đi.',
        [-3, -3, 5, 5],
      )
    return verdict(
      'Đủ thân thiết, đúng lịch và sở thích',
      'slight_blush',
      plan === 0
        ? 'Ừ, cùng đi nhé. Tớ muốn cho cậu xem chỗ Mugi hay ngủ.'
        : 'Ừ, tớ muốn đi cùng cậu. Hẹn ở cổng triển lãm nhé!',
      [3, 3, -5, -5],
      true,
      true,
    )
  }
  if (kind === 'space') {
    if (!busy)
      return verdict(
        'Bỏ lỡ lúc cô muốn trò chuyện',
        'neutral',
        night ? 'À… vậy ngủ ngon nhé.' : 'Ừm, cậu cứ đi trước đi.',
        [-1, 0, 0, -4],
      )
    return verdict(
      'Tôn trọng khoảng riêng',
      'tired',
      sc.busy ? 'Ừ, hẹn cậu lúc khác nhé. Cảm ơn cậu.' : 'Ừm, tớ sẽ nghỉ một lát.',
      [0, 2, -3, -9],
    )
  }
  if (kind === 'help') {
    if (sc.favor)
      return verdict(
        'Giúp đúng việc · ' + sc.favor,
        'warm_smile',
        favorAnswers[slot] || sc.answer,
        [3.5, 5, -4, -5],
      )
    return verdict(
      'Can thiệp khi không cần',
      'guarded',
      busy ? 'Tớ tự lo được. Cho tớ yên một lát nhé.' : 'Không cần đâu. Tớ chỉ định kể cậu nghe thôi.',
      [-1, -1, 4, 7],
    )
  }
  if (!t || repeated)
    return verdict(
      'Lặp lại hoặc không có nội dung',
      'guarded',
      repeated ? 'Hình như cậu nói câu này rồi.' : '… Ý cậu là sao?',
      [-2, -2, 5, 9],
    )
  if (recall) {
    const early = Math.floor(recall.slot / 4) >= Math.floor(slot / 4)
    const used = log.some((e) => e.pin === pin)
    if (early || used || busy || t.length < 6)
      return verdict(
        'Nhắc lại chuyện cũ không đúng lúc',
        'guarded',
        busy ? 'Chuyện đó để sau được không?' : used ? 'Lại là chuyện ấy à?' : 'Tớ vừa kể mà nhỉ?',
        [-1, -2, 4, 7],
      )
    const memoryTopic = sceneAt({ ...state, slot: recall.slot }).topic
    const shared = normalize(recall.text)
      .split(' ')
      .some(
        (word) =>
          word.length >= 4 && !/minh|khong|nhung|chuyen|cung/.test(word) && t.split(' ').includes(word),
      )
    if (!memoryTopic.test(t) && !shared)
      return verdict(
        'Ký ức không khớp chủ đề',
        'neutral',
        'Khoan đã, hai chuyện này liên quan với nhau thế nào nhỉ?',
        [0, -1, 1, 2],
      )
    return verdict(
      'Nhớ lời cô từ ngày trước',
      'slight_blush',
      [
        'Cậu vẫn còn nhớ chuyện đó à? Tớ cứ nghĩ chỉ mình tớ để ý.',
        'Thật ra… tớ vui vì cậu vẫn nhớ đấy.',
        'Ừ, hôm đó tớ đã muốn kể cậu nghe thêm một chút.',
      ][slot % 3],
      [6, 6, -5, -4],
      false,
    )
  }
  if (/xinh|de thuong|dep qua|yeu cau|nho cau|so dien thoai|ban gai|cute|beautiful|love you/.test(t)) {
    if (busy || s.guard > 45)
      return verdict('Tiến quá nhanh', 'guarded', 'À… cậu làm tớ hơi khó xử đấy.', [-3, -2, 7, 9])
    return verdict(
      'Lời khen riêng tư',
      'slight_blush',
      'Tự nhiên lại nói thế… cảm ơn cậu.',
      [3, 0, 1, 0],
      false,
    )
  }
  if (slot === 6 && /lai day|goi|duoi theo|bat no|om no/.test(t))
    return verdict('Làm mèo hoảng sợ', 'annoyed', 'Suỵt… ôi, nó chạy mất rồi.', [-2, -3, 4, 5])
  const topical = sc.topic.test(t.replace(/^(anh|em) (cung |rat |muon |thich |se |co |la |dang )/, ''))
  if (topical)
    return verdict(
      'Lắng nghe đúng ngữ cảnh',
      busy ? 'neutral' : slot % 2 ? 'amused' : 'warm_smile',
      sc.answer,
      busy ? [2, 3, -3, -3] : [5, 4.5, -4, -4],
      false,
    )
  if (slot === 0 && /chao|hello|^hi\b/.test(t))
    return verdict(
      'Chào ngắn gọn',
      'neutral',
      'Chào cậu. Cậu muốn gọi món gì hôm nay?',
      [0, 1, -0.5, 0],
      false,
    )
  if (busy)
    return verdict(
      'Bắt chuyện lúc bận hoặc mệt',
      sc.busy ? 'guarded' : 'tired',
      sc.busy ? 'Xin lỗi, giờ tớ hơi bận.' : 'Ừm… tớ hơi mệt. Nói chuyện sau nhé.',
      [-1, 0, 3, 6],
      false,
    )
  if (fact && !previous)
    return verdict('Chia sẻ mới', 'amused', 'Ra vậy. Tớ sẽ nhớ chuyện này.', [2, 3, -2, -2], false)
  if (/cam on|chuc|xin loi|nghi ngoi|khong sao|thanks|sorry/.test(t))
    return verdict('Lịch sự', 'neutral', 'Ừ, cảm ơn cậu nhé.', [1, 1, -1, -2], false)
  return verdict(
    'Chuyện phiếm',
    'neutral',
    last?.kind === 'say' ? 'Ừm… rồi sao nữa?' : 'À, ra vậy.',
    [0, 0.5, 0, 1],
    false,
  )
}

// Apply one atomic turn. Only the game rules, never a provider, decide the ending.
export function resolve(state, action, assessment) {
  if (state.ending || state.result) return state
  const { judge, reason, fact, win } = assessment
  const stats = { ...state.stats }
  for (const k of statNames) stats[k] = clamp(stats[k] + judge.stat_deltas[k])
  stats.energy = clamp(
    stats.energy + (action.kind === 'space' ? 14 : -4 - Math.max(judge.stat_deltas.annoyance, 0) * 0.6),
  )
  const blocked = stats.guard >= 95 || stats.annoyance >= 80
  const ending = blocked ? 'blocked' : win ? 'date' : state.slot === 27 ? 'timeout' : null
  const finalJudge = blocked
    ? {
        ...judge,
        expression: 'guarded',
        reply_text: state.slot % 4 === 3 ? 'Đã xem' : 'Xin lỗi. Từ giờ mình chỉ chào nhau ở quán thôi nhé.',
        subtext_cue:
          state.slot % 4 === 3
            ? 'Bạn không thể gửi thêm tin nhắn cho Hana.'
            : 'Cô cúi chào rồi quay đi. Lần này, cô không ngoảnh lại.',
      }
    : judge
  const result = { slot: state.slot, observed: state.observed, ...action, judge: finalJudge, reason, fact }
  return { ...state, stats, ending, result, log: [...state.log, result] }
}
