export default class UI {
  constructor(scene) {
    this.scene = scene
    const { add } = scene
    this.healthBg = add.rectangle(20, 20, 220, 14, 0x222222).setOrigin(0,0).setScrollFactor(0)
    this.health = add.rectangle(22, 22, 216, 10, 0x32cd32).setOrigin(0,0).setScrollFactor(0)
    this.text = add.text(20, 40, 'Score 0  Wave 1  Lives 3', { fontFamily: 'monospace', fontSize: 14, color: '#fff' }).setScrollFactor(0)
  }
  setHealth(frac) {
    this.health.width = Math.max(0, 216 * frac)
    this.health.fillColor = frac > 0.5 ? 0x32cd32 : (frac > 0.25 ? 0xffa500 : 0xff3b30)
  }
  setMeta(score, wave, lives) {
    this.text.setText(`Score ${score}  Wave ${wave}  Lives ${lives}`)
  }
}
