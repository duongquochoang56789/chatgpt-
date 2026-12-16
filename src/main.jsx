import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  Bookmark,
  BookHeart,
  CloudSun,
  Eye,
  EyeOff,
  Feather,
  HandHeart,
  Heart,
  History,
  Leaf,
  MapPin,
  Maximize,
  Minimize,
  Moon,
  RotateCcw,
  Send,
  Settings,
  Smartphone,
  Sun,
  Sunset,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { Drawer, Notebook, Config, HistoryLog, Invite, Developer } from './Drawers'
import { newGame, advance, resolve, parseInvitation } from './engine'
import { judgeTurn } from './provider'
import { dates, days, locations, times, when, sceneAt, dateOpen } from './story'
import Scene from './Scene'
import { notifySpeech } from './speech'
import { sound } from './sound'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/400-italic.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/lora/600.css'
import './style.css'

const saveKey = 'hanami.save.1'
function restore() {
  try {
    const data = JSON.parse(localStorage.getItem(saveKey))
    if (data?.log && data.stats && data.slot >= 0 && data.slot < 28) return data
  } catch {}
  return newGame()
}
function IconButton({ title, children, plain = false, ...props }) {
  return (
    <button
      type="button"
      aria-label={title}
      title={title}
      className={plain ? 'plain' : 'round glass'}
      {...props}
    >
      {children}
    </button>
  )
}

function Flower() {
  return (
    <svg viewBox="-20 -20 40 40" className="flower" aria-hidden>
      {[0, 72, 144, 216, 288].map((a) => (
        <g key={a} transform={'rotate(' + a + ')'}>
          <path fill="currentColor" d="M0 -2C-8 -6 -9 -15 -3 -19L0 -16 3 -19C9 -15 8 -6 0 -2Z" />
          <circle cy="-6" r="1" fill="#ad5968" />
        </g>
      ))}
      <circle r="3" fill="#ffe0bd" />
    </svg>
  )
}

function App() {
  const [game, setGame] = useState(restore)
  const [panel, setPanel] = useState('')
  const [text, setText] = useState('')
  const [recall, setRecall] = useState(null)
  const [model, setModel] = useState(null)
  const [config, setConfig] = useState({ provider: 'local', key: '', model: '' })
  const [muted, setMuted] = useState(false)
  const [motion, setMotion] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [quick, setQuick] = useState(false)
  const [full, setFull] = useState(false)
  const [notice, setNotice] = useState('')
  const [hidden, setHidden] = useState(false)
  const [waiting, setWaiting] = useState(null)
  const [reading, setReading] = useState(false)
  const [drag, setDrag] = useState(false)
  const [epilogue, setEpilogue] = useState(false)
  const noticeTimer = useRef(),
    controller = useRef(),
    file = useRef(),
    input = useRef()
  const { slot, result, ending, observed } = game
  const day = Math.floor(slot / 4),
    period = slot % 4,
    night = period === 3
  const dateScene = epilogue && ending === 'date'
  const scene = dateScene ? { ...sceneAt(game), place: 'river' } : sceneAt(game)
  const ClockIcon = dateScene ? Sunset : [Sun, CloudSun, Sunset, Moon][period]
  const expression = result?.judge.expression || scene.expression
  const line = result?.judge.reply_text || scene.line
  const cue = result?.judge.subtext_cue || scene.cue
  const pin = { id: slot * 2 + Number(!!result), slot, text: line }
  const pinned = game.pins.some((p) => p.id === pin.id)
  const [shown, setShown] = useState(0)
  const [high, setHigh] = useState(false)
  const canReply = !waiting && !result
  const showPanel = (p) => {
    setHidden(false)
    setPanel(p)
  }
  const configProps = {
    config,
    setConfig,
    load: () => file.current.click(),
    model,
    unload: () => setModel(null),
  }
  const inform = (msg) => {
    setNotice(msg)
    clearTimeout(noticeTimer.current)
    noticeTimer.current = setTimeout(() => setNotice(''), 3100)
  }
  function chooseFile(f) {
    if (!f) return
    if (!/\.vrm$/i.test(f.name)) return inform('Hãy chọn tệp mô hình .vrm')
    setModel(f)
    inform('Đang đọc mô hình…')
  }

  useEffect(() => {
    try {
      localStorage.setItem(saveKey, JSON.stringify(game))
    } catch {
      inform('Trình duyệt không cho phép lưu tiến trình.')
    }
  }, [game])
  useEffect(() => setReading(observed && !result), [observed, result, slot])
  useEffect(() => {
    sound.setScene(scene.place, dateScene ? 26 : slot)
  }, [slot, dateScene])
  useEffect(() => {
    if (quick || !motion) {
      setShown(line.length)
      return
    }
    let n = 0
    setShown(0)
    const id = setInterval(() => {
      n++
      setShown((old) => Math.max(old, n))
      if (n >= line.length) clearInterval(id)
    }, 22)
    return () => clearInterval(id)
  }, [slot, line, quick, motion])
  useEffect(() => {
    const key = (e) => {
      if (e.ctrlKey && e.shiftKey && e.code === 'KeyD') {
        e.preventDefault()
        setHidden(false)
        setPanel((p) => (p === 'dev' ? '' : 'dev'))
        return
      }
      if (e.target.closest('input,textarea,dialog') || panel) return
      if (e.key === 'Escape') setHidden(false)
      else if (e.code === 'KeyH' && !e.ctrlKey && !e.metaKey) setHidden((h) => !h)
      else if ((e.code === 'Space' || e.key === 'Enter') && !e.target.closest('button')) {
        e.preventDefault()
        if (hidden) setHidden(false)
        else if (shown < line.length) setShown(line.length)
        else if (result && !epilogue) next()
        else if (canReply) input.current?.focus()
      }
    }
    const screen = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', screen)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', key)
      document.removeEventListener('fullscreenchange', screen)
    }
  })
  function togglePin(item) {
    if (game.pins.some((p) => p.id === item.id)) {
      setGame({ ...game, pins: game.pins.filter((p) => p.id !== item.id) })
      if (recall?.id === item.id) setRecall(null)
      inform('Đã bỏ ghim')
    } else {
      setGame({ ...game, pins: [...game.pins, item] })
      inform('Đã ghim vào sổ tay')
    }
  }
  function reset() {
    controller.current?.abort()
    controller.current = null
    setWaiting(null)
    setText('')
    setPanel('')
    setRecall(null)
    setGame(newGame())
    setEpilogue(false)
    setHigh(false)
    setNotice('')
  }
  async function play(action) {
    if (!canReply || controller.current) return
    if (action.kind === 'say') {
      if (!action.text.trim()) return input.current.focus()
      action.pin = recall?.id
    }
    sound.init()
    const ctrl = new AbortController()
    controller.current = ctrl
    setPanel('')
    setWaiting(action)
    setReading(false)
    setText('')
    setRecall(null)
    if (action.kind === 'ask' || (action.kind === 'say' && parseInvitation(action.text))) {
      setHigh(true)
      sound.tension()
    }
    const begin = performance.now()
    try {
      const outcome = await judgeTurn(game, action, config, ctrl.signal)
      const delay = outcome.judge.reply_delay_ms - (performance.now() - begin)
      if (delay > 0) await new Promise((done) => setTimeout(done, delay))
      if (ctrl.signal.aborted) return
      if (outcome.fallback) inform('Không nhận được phản hồi AI hợp lệ. Đã dùng chế độ cục bộ.')
      const updated = resolve(game, action, outcome)
      setGame(updated)
      if (!night) notifySpeech(updated.result.judge)
      setShown(0)
      if (updated.stats.guard - game.stats.guard >= 7) {
        sound.tension()
        setHigh(true)
      } else sound.message()
    } catch {
      if (!ctrl.signal.aborted) inform('Chưa thể gửi. Bạn vẫn còn lượt này.')
    } finally {
      if (controller.current === ctrl) {
        controller.current = null
        setWaiting(null)
        setTimeout(() => setHigh(false), 1200)
      }
    }
  }
  function next() {
    if (ending) return setEpilogue(true)
    setShown(0)
    setGame(advance(game))
  }
  const tip = observed && scene.favor ? scene.favor : 'Giúp đỡ'
  const actions = [
    [
      Eye,
      'Quan sát',
      () => {
        if (!observed) setGame({ ...game, observed: true })
        setReading(!reading)
        setShown(line.length)
      },
    ],
    [HandHeart, tip, () => play({ kind: 'help', text: scene.favor || 'Đề nghị giúp đỡ' })],
    [Leaf, 'Cho cô ấy nghỉ', () => play({ kind: 'space', text: 'Để Hana có khoảng riêng' })],
    [Heart, 'Mời đi chơi', () => showPanel('invite')],
  ]
  const finish =
    ending === 'date'
      ? [
          'Một lời hẹn đầu tiên',
          dates[game.free] +
            ' · ' +
            (result.plan === 0 || parseInvitation(result.text)?.plan === 0
              ? 'Bờ sông Meguro'
              : 'Triển lãm ảnh'),
          'Hana gửi một tấm ảnh chụp hai chiếc bóng trên đường. “Lần tới, cậu mang máy ảnh theo nhé.”',
        ]
      : ending === 'blocked'
        ? [
            'Một khoảng lặng',
            'Hana đã chọn giữ khoảng cách.',
            'Bạn tôn trọng quyết định của cô ấy. Có những lời nên để dành cho một lúc khác.',
          ]
        : [
            'Mùa hoa khép lại',
            'Bảy ngày đã trôi qua.',
            'Bạn và Hana vẫn là những người quen ở quán. Một lời mời cần cả sự gần gũi lẫn thời điểm thích hợp.',
          ]

  return (
    <main
      className={motion ? '' : 'noMotion'}
      onClickCapture={(e) => {
        if (e.target.closest('button')) sound.click()
      }}
      onDragOver={(e) => {
        e.preventDefault()
        setDrag(true)
      }}
      onDragLeave={(e) => {
        if (!e.relatedTarget) setDrag(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setDrag(false)
        chooseFile(e.dataTransfer.files[0])
      }}
    >
      <Scene
        scene={scene}
        slot={dateScene ? 26 : slot}
        expression={expression}
        still={!motion}
        speaking={!night && !waiting && shown < line.length}
        observed={reading}
        tense={high || panel === 'invite'}
        model={model}
        onModelError={() => {
          setModel(null)
          inform('Không đọc được mô hình VRM. Đã dùng lại Hana 2.5D.')
        }}
      />
      <input
        hidden
        type="file"
        ref={file}
        accept=".vrm"
        onChange={(e) => {
          chooseFile(e.target.files[0])
          e.target.value = ''
        }}
      />
      {hidden ? (
        <button className="showUI" onClick={() => setHidden(false)} aria-label="Hiện giao diện">
          <Eye />
        </button>
      ) : (
        <>
          <div className="topBar">
            <div className="clock glass">
              <div className="clockFace">
                <ClockIcon />
                <b>{dateScene ? (game.free === 2 ? '16:00' : '19:00') : times[period]}</b>
              </div>
              <div className="today">
                <div>
                  {days[dateScene ? 6 : day]}
                  <span>Ngày {dateScene ? 7 : day + 1}/7</span>
                </div>
                <small>
                  {night && !dateScene ? <Smartphone /> : <MapPin />}
                  {locations[scene.place]}
                </small>
              </div>
            </div>
            <nav>
              <button
                className="glass bookButton"
                onClick={() => showPanel('notebook')}
                aria-label="Sổ tay"
              >
                <BookHeart />
                <span>Sổ tay</span>
              </button>
              <IconButton
                title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                onClick={() => {
                  sound.enable(muted)
                  setMuted(!muted)
                }}
              >
                {muted ? <VolumeX /> : <Volume2 />}
              </IconButton>
              <IconButton title="Cài đặt" onClick={() => showPanel('settings')}>
                <Settings />
              </IconButton>
              {document.fullscreenEnabled && (
                <IconButton
                  title={full ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
                  onClick={async () => {
                    try {
                      await (full
                        ? document.exitFullscreen()
                        : document.documentElement.requestFullscreen())
                    } catch {
                      inform('Trình duyệt đang giới hạn toàn màn hình.')
                    }
                  }}
                >
                  {full ? <Minimize /> : <Maximize />}
                </IconButton>
              )}
            </nav>
          </div>
          <div className="lower">
            {epilogue ? (
              <section className="dialogue ending">
                <div className="endTools">
                  <IconButton plain title="Lịch sử hội thoại" onClick={() => showPanel('history')}>
                    <History />
                  </IconButton>
                </div>
                <Flower />
                <h1>{finish[0]}</h1>
                <b>{finish[1]}</b>
                <p>{finish[2]}</p>
                <button className="primary" onClick={reset}>
                  <RotateCcw size={17} /> Bắt đầu tuần mới
                </button>
              </section>
            ) : (
              <section className="dialogue">
                <div className="speaker">
                  <Flower />
                  <h1>Hana</h1>
                  <span className="flourish" />
                  <div className="utilities">
                    <IconButton
                      plain
                      title={pinned ? 'Bỏ ghim' : 'Ghim lời Hana'}
                      disabled={!!waiting}
                      onClick={() => togglePin(pin)}
                    >
                      <Bookmark style={pinned ? { fill: 'var(--pink)', color: 'var(--pink)' } : {}} />
                    </IconButton>
                    <IconButton plain title="Lịch sử hội thoại" onClick={() => showPanel('history')}>
                      <History />
                    </IconButton>
                    <IconButton plain title="Ẩn giao diện (H)" onClick={() => setHidden(true)}>
                      <EyeOff />
                    </IconButton>
                  </div>
                </div>
                <div className="words" aria-live="polite" onClick={() => setShown(line.length)}>
                  {waiting ? (
                    <>
                      <p className="dots">
                        <i />
                        <i />
                        <i />
                      </p>
                      <em>{night ? 'Hana đang nhập…' : 'Hana im lặng một thoáng…'}</em>
                    </>
                  ) : (
                    <>
                      <p aria-label={line}>
                        {line.slice(0, shown)}
                        <span aria-hidden>{line.slice(shown)}</span>
                      </p>
                      <em className={reading ? 'observing' : ''}>
                        {reading ? <Eye size={17} /> : null}
                        {reading ? scene.detail : cue}
                      </em>
                    </>
                  )}
                </div>
                {!result ? (
                  <div className="choices" inert={waiting ? true : undefined}>
                    <div className="tactics">
                      {actions.map(([Icon, title, doIt], i) => (
                        <button
                          key={i}
                          className={i === 3 ? 'ask' : i === 0 && reading ? 'active' : ''}
                          disabled={i === 3 && !dateOpen(slot, 3)}
                          onClick={doIt}
                        >
                          <Icon />
                          <span>{title}</span>
                        </button>
                      ))}
                    </div>
                    {recall && (
                      <button className="recall" onClick={() => setRecall(null)} title="Bỏ gợi nhắc">
                        <Bookmark size={15} />
                        <span>{recall.text}</span>
                        <X size={15} />
                      </button>
                    )}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        play({ kind: 'say', text: text.trim() })
                      }}
                    >
                      <Feather className="pen" />
                      <input
                        aria-label="Trả lời Hana"
                        ref={input}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        maxLength={360}
                        autoComplete="off"
                        placeholder={night ? 'Nhắn tin cho Hana…' : 'Nói gì đó với Hana…'}
                      />
                      <button type="submit" aria-label="Gửi" title="Gửi (Enter)">
                        <Send />
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="after">
                    <div className="speakBack">
                      <span>Bạn</span>
                      <p>{result.text}</p>
                    </div>
                    <button className="primary next" onClick={next}>
                      {ending ? 'Xem kết thúc' : 'Tiếp tục'}
                      {!ending && <small>{when(slot + 1)}</small>}
                      <ArrowRight size={20} />
                    </button>
                  </div>
                )}
              </section>
            )}
          </div>
        </>
      )}
      {drag && (
        <div className="drop">
          <BookHeart />
          Thả tệp .vrm để thay nhân vật
        </div>
      )}
      {notice && !panel && (
        <div role="status" className="toast">
          {notice}
        </div>
      )}
      {panel && (
        <Drawer type={panel} close={() => setPanel('')}>
          {notice && <div role="status">{notice}</div>}
          {panel === 'history' && <HistoryLog game={game} />}
          {panel === 'notebook' && (
            <Notebook
              game={game}
              canReply={canReply}
              togglePin={togglePin}
              onRecall={(item) => {
                setRecall(item)
                setPanel('')
                requestAnimationFrame(() => input.current.focus())
              }}
            />
          )}
          {panel === 'invite' && <Invite game={game} play={play} />}
          {panel === 'dev' && <Developer game={game} config={configProps} />}
          {panel === 'settings' && (
            <>
              <label className="toggle">
                Âm thanh
                <input
                  type="checkbox"
                  checked={!muted}
                  onChange={() => {
                    sound.enable(muted)
                    setMuted(!muted)
                  }}
                />
              </label>
              <label className="toggle">
                Hiệu ứng chuyển động
                <input type="checkbox" checked={motion} onChange={() => setMotion(!motion)} />
              </label>
              <label className="toggle">
                Hiện ngay toàn bộ lời thoại
                <input type="checkbox" checked={quick} onChange={() => setQuick(!quick)} />
              </label>
              <Config {...configProps} />
              <button className="wide danger" onClick={() => showPanel('reset')}>
                <RotateCcw size={17} />
                Chơi lại từ đầu
              </button>
            </>
          )}
          {panel === 'reset' && (
            <>
              <p>Tuần hiện tại cùng toàn bộ ký ức và lịch sử sẽ bị xóa khỏi trình duyệt này.</p>
              <button className="primary" onClick={reset}>
                Bắt đầu tuần mới
              </button>
              <button className="wide" onClick={() => showPanel('settings')}>
                Quay lại
              </button>
            </>
          )}
        </Drawer>
      )}
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)
