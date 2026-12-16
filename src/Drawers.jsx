import React, { useEffect, useRef } from 'react'
import {
  ArrowRight,
  Bookmark,
  BookHeart,
  CalendarDays,
  Check,
  ChevronRight,
  Code2,
  Flower2,
  Heart,
  History,
  KeyRound,
  MapPin,
  RotateCcw,
  Settings2,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { dates, when, sceneAt, outings, dateOpen } from './story'
import { makeInvitation, statNames } from './engine'

const headings = {
  notebook: ['Sổ tay', BookHeart],
  history: ['Lịch sử', History],
  settings: ['Cài đặt', Settings2],
  dev: ['Nhà phát triển', Code2],
  invite: ['Ngỏ lời hẹn', Heart],
  reset: ['Chơi lại từ đầu?', RotateCcw],
}

export function Drawer({ type, close, children }) {
  const dialog = useRef()
  const [title, Icon] = headings[type]
  useEffect(() => {
    const d = dialog.current
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-labelledby="panel-name"
      onCancel={close}
      className={'panel ' + type}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <article>
        <header>
          <Icon />
          <h2 id="panel-name">{title}</h2>
          <button className="plain" aria-label="Đóng" onClick={close}>
            <X />
          </button>
        </header>
        <div key={type} className="panelBody">
          {children}
        </div>
      </article>
    </dialog>
  )
}
export function Config({ config, setConfig, load, model, unload }) {
  const patch = (obj) => setConfig({ ...config, ...obj })
  return (
    <>
      <h3>Nhân vật</h3>
      <button className="wide" onClick={load}>
        <Upload size={18} />
        {model ? 'Đổi mô hình VRM' : 'Chọn tệp .vrm'}
        <ChevronRight />
      </button>
      {model ? (
        <>
          <p>{model.name}</p>
          <button className="link" onClick={unload}>
            Dùng lại Hana 2.5D
          </button>
        </>
      ) : (
        <p>Hoặc thả mô hình vào cửa sổ game. Tệp chỉ được đọc trên thiết bị này.</p>
      )}
      <h3>Bộ đánh giá hội thoại</h3>
      <div className="segmented">
        {['local', 'gemini', 'openai'].map((id, i) => (
          <button
            key={id}
            aria-pressed={config.provider === id}
            onClick={() => patch({ provider: id, key: '', model: '' })}
          >
            {['Cục bộ', 'Gemini', 'OpenAI'][i]}
          </button>
        ))}
      </div>
      {config.provider === 'local' ? (
        <p>Chơi ngay trên thiết bị. Không cần tài khoản hay khóa API.</p>
      ) : (
        <>
          <label>
            <KeyRound size={16} /> Khóa API
            <input
              type="password"
              name="session-key"
              placeholder="Nhập khóa cá nhân"
              autoComplete="off"
              value={config.key}
              onChange={(e) => patch({ key: e.target.value })}
            />
          </label>
          <label>
            Mô hình
            <input
              value={config.model}
              placeholder={config.provider === 'openai' ? 'gpt-4.1-mini' : 'gemini-2.5-flash'}
              onChange={(e) => patch({ model: e.target.value.trim() })}
            />
          </label>
          <p>
            Khi bạn nhập khóa, hội thoại và ký ức sẽ được gửi trực tiếp đến nhà cung cấp đã chọn, có thể mất
            phí. Khóa chỉ ở trong bộ nhớ của thẻ này. Dùng khóa riêng trên máy tin cậy. Thiếu khóa hoặc kết
            nối lỗi sẽ tự chuyển sang cục bộ.
          </p>
        </>
      )}
    </>
  )
}
export function Developer({ game, config }) {
  return (
    <>
      <h3>Tâm lý · {when(game.slot)}</h3>
      {[...statNames, 'energy'].map((k) => (
        <div className="meter" key={k}>
          <span>{k === 'energy' ? 'CurrentEnergy' : k}</span>
          <progress max="100" value={game.stats[k]} />
          <b>{Number(game.stats[k].toFixed(1))}</b>
        </div>
      ))}
      <p>Lịch rảnh · {dates[game.free]}</p>
      <h3>Đánh giá gần nhất</h3>
      <p>{game.log.at(-1)?.reason || 'Chưa có phản hồi.'}</p>
      {game.log.length > 0 && <pre>{JSON.stringify(game.log.at(-1).judge, null, 2)}</pre>}
      <h3>Bộ nhớ người chơi</h3>
      {game.log.every((e) => !e.judge.memory_extracted) && <p>Chưa có dữ kiện.</p>}
      {game.log.map(
        (e) =>
          e.judge.memory_extracted && (
            <p key={e.slot}>
              {when(e.slot)} · {e.judge.memory_extracted}
            </p>
          ),
      )}
      <Config {...config} />
    </>
  )
}
export function Notebook({ game, onRecall, togglePin, canReply }) {
  return (
    <>
      <div className="objective">
        <h3>
          <Flower2 size={18} /> Bảy ngày mùa xuân
        </h3>
        <p>
          Bạn là một nam sinh viên ở Seiran. Hana, 21 tuổi, vừa học vừa làm ở quán bạn hay ghé. Hai bạn đã
          trao đổi liên lạc trong nhóm trường.
        </p>
        <p>
          Trong bảy ngày, hãy tìm hiểu Hana và mời cô ấy đi chơi cuối tuần khi cả hai đủ thân. Để ý sở thích
          và giờ rảnh của cô ấy trước khi quá muộn.
        </p>
      </div>
      <h3>Ký ức đã ghim</h3>
      <p>
        Dùng biểu tượng dấu trang bên cạnh tên Hana để ghim lời cô ấy. Sang ngày khác, chọn một ký ức để gợi
        lại cùng câu trả lời của bạn. Hãy lựa lúc thích hợp.
      </p>
      {game.pins.length === 0 && (
        <div className="empty">
          <Bookmark /> Chưa ghim lời nào
        </div>
      )}
      {[...game.pins].reverse().map((pin) => {
        const used = game.log.some((e) => e.pin === pin.id)
        return (
          <div key={pin.id} className="entry">
            <small>
              {when(pin.slot)}
              <button className="plain" aria-label="Bỏ ghim" onClick={() => togglePin(pin)}>
                <Trash2 size={16} />
              </button>
            </small>
            <p>{pin.text}</p>
            {used ? (
              <small>Đã nhắc lại</small>
            ) : (
              canReply && (
                <button className="link" onClick={() => onRecall(pin)}>
                  Gợi lại <ArrowRight size={15} />
                </button>
              )
            )}
          </div>
        )
      })}
      <h3>Cách chơi</h3>
      <p>
        Quan sát miễn phí một lần mỗi buổi. Một câu nói, một hành động hay một lời mời sẽ dùng lượt của buổi
        đó. Cử chỉ và khoảng lặng cũng là lời đáp.
      </p>
      <p>
        Game tự lưu tiến trình trên trình duyệt này. Nhấn H để ẩn hoặc hiện giao diện, Esc để đóng cửa sổ.
      </p>
    </>
  )
}
export function HistoryLog({ game }) {
  return (
    <>
      {!game.result && (
        <div className="entry">
          <small>{when(game.slot)}</small>
          <p>{sceneAt(game).line}</p>
        </div>
      )}
      {[...game.log].reverse().map((e) => {
        const scene = sceneAt({ ...game, slot: e.slot })
        return (
          <div className="entry" key={e.slot}>
            <small>{when(e.slot)}</small>
            <p>{scene.line}</p>
            {e.observed && (
              <p>
                <i>{scene.detail}</i>
              </p>
            )}
            <p className="mine">Bạn · {e.text}</p>
            <p>{e.judge.reply_text}</p>
          </div>
        )
      })}
    </>
  )
}
export function Invite({ game, play }) {
  const [plan, setPlan] = React.useState(-1)
  const [date, setDate] = React.useState(-1)
  return (
    <>
      <p>
        Một lời mời sẽ dùng lượt {when(game.slot).toLowerCase()}. Hana có thể từ chối nếu hai bạn chưa đủ
        thân.
      </p>
      <h3>
        <MapPin size={17} /> Mình đi đâu?
      </h3>
      {outings.map((activity, i) => (
        <button key={i} className="option" aria-pressed={plan === i} onClick={() => setPlan(i)}>
          {activity}
          {plan === i && <Check />}
        </button>
      ))}
      <h3>
        <CalendarDays size={17} /> Hẹn lúc nào?
      </h3>
      {dates.map((time, i) => (
        <button
          key={i}
          className="option"
          aria-pressed={date === i}
          disabled={!dateOpen(game.slot, i)}
          onClick={() => setDate(i)}
        >
          {time}
          {date === i && <Check />}
        </button>
      ))}
      <button
        className="primary"
        disabled={date < 0 || plan < 0}
        onClick={() => play(makeInvitation(plan, date))}
      >
        <Heart size={18} />
        Gửi lời mời
      </button>
    </>
  )
}
