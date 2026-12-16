const progression = [
  [146.83, 220, 277.18, 349.23],
  [110, 164.81, 246.94, 329.63],
  [130.81, 196, 246.94, 329.63],
  [98, 146.83, 220, 293.66],
]
class Soundscape {
  active = true
  slot = 0
  place = 'cafe'
  bar = 0
  init() {
    if (!this.active || !window.AudioContext) return
    if (!this.ctx) {
      this.ctx = new AudioContext()
      this.out = this.ctx.createGain()
      this.out.gain.value = 0.48
      this.out.connect(this.ctx.destination)
      const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate)
      const samples = buffer.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
      this.noise = this.ctx.createBufferSource()
      this.noise.buffer = buffer
      this.noise.loop = true
      this.filter = this.ctx.createBiquadFilter()
      this.filter.type = 'bandpass'
      this.filter.Q.value = 0.85
      this.air = this.ctx.createGain()
      this.air.gain.value = 0.025
      this.noise.connect(this.filter).connect(this.air).connect(this.out)
      this.noise.start()
      this.setScene(this.place, this.slot)
      this.chord()
      this.timer = setInterval(() => this.chord(), 4100)
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this.ctx.suspend()
        else if (this.active) this.ctx.resume()
      })
    }
    if (this.ctx.state === 'suspended') this.ctx.resume()
  }
  enable(on) {
    this.active = on
    if (!on) this.ctx?.suspend()
    else this.init()
  }
  note(hz, delay, length, volume, attack = 0.02, type = 'sine') {
    if (!this.active || !this.ctx) return
    const { ctx } = this
    const t = ctx.currentTime + delay
    const osc = ctx.createOscillator(),
      gain = ctx.createGain()
    osc.type = type
    osc.frequency.value = hz
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(volume, t + attack)
    gain.gain.exponentialRampToValueAtTime(0.00001, t + length)
    osc.connect(gain).connect(this.out)
    osc.start(t)
    osc.stop(t + length + 0.01)
  }
  chord() {
    if (!this.ctx || !this.active || document.hidden) return
    const pitches = progression[this.bar++ % 4]
    const transpose = [1.122, 1.335, 1, 0.89][this.slot % 4]
    pitches.forEach((f, i) => {
      this.note(f * transpose, i * 0.098, 6, 0.052, 0.32, 'triangle')
      this.note(f * transpose * 1.002, i * 0.098, 6, 0.04, 0.48)
    })
    this.note(2 * transpose * pitches[(this.bar % 3) + 1], 1.96, 3, 0.036)
    if (this.place === 'night' || this.place === 'river') {
      for (let j = 0; j < 4; j++) this.note(3790 + Math.random() * 80, 2.7 + j * 0.17, 0.14, 0.009)
    } else if (this.place === 'cafe') {
      for (let j = 0; j < 12; j++)
        this.note(160 + Math.random() * 185, j * 0.32, 0.56, 0.013, 0.09, 'triangle')
      this.note(1550, 1.95, 0.28, 0.017)
    }
  }
  setScene(place, slot) {
    this.place = place
    this.slot = slot
    if (!this.ctx) return
    this.filter.frequency.setTargetAtTime(
      { cafe: 480, train: 150, campus: 720, river: 1100, night: 190 }[place],
      this.ctx.currentTime,
      0.25,
    )
    if (place === 'train') [440, 554, 659, 880].forEach((f, i) => this.note(f, i * 0.21, 1.1, 0.065))
    if (place === 'cafe') [880, 1046].forEach((f, i) => this.note(f, i * 0.2, 1.2, 0.036))
  }
  click() {
    this.init()
    this.note(868, 0, 0.16, 0.052, 0.005)
    this.note(1319, 0.02, 0.23, 0.03, 0.005)
  }
  message() {
    this.note(659, 0, 0.45, 0.085)
    this.note(988, 0.11, 0.8, 0.055)
  }
  tension() {
    this.note(64, 0, 2.7, 0.18, 0.21)
    this.note(66, 0, 2.9, 0.12, 0.26)
  }
}
export const sound = new Soundscape()
