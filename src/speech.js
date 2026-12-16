// Optional voice integration. A host can supply a Japanese localization or use its own player.
export function notifySpeech({ reply_text, expression }) {
  window.dispatchEvent(
    new CustomEvent('hana:line', {
      detail: {
        text: reply_text,
        expression,
        speakJapanese(localizedText) {
          if (!localizedText || !window.speechSynthesis) return
          const line = new SpeechSynthesisUtterance(localizedText)
          line.lang = 'ja-JP'
          window.speechSynthesis.cancel()
          window.speechSynthesis.speak(line)
        },
      },
    }),
  )
}
