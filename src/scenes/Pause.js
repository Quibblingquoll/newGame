export default class Pause extends Phaser.Scene {
  constructor(){ super('Pause') }
  create(data){
    this.scene.bringToTop()
    const { width, height } = this.scale
    this.add.rectangle(0,0,width,height,0x000000,0.6).setOrigin(0)
    this.add.text(width/2, height/2-60, 'Paused', { fontSize: 28, fontFamily: 'monospace' }).setOrigin(0.5)

    // Sliders (simple text-based controls to avoid UI libs)
    this.musicVol = data.music.volume ?? 0.5
    this.sfxVol = data.sfxVol ?? 0.8
    this.music = data.music

    const label = this.add.text(width/2, height/2, this.text(), { fontSize: 16 }).setOrigin(0.5)

    this.input.keyboard.on('keydown-LEFT', ()=>{ this.musicVol = Math.max(0, this.musicVol-0.1); this.music.setVolume(this.musicVol); label.setText(this.text()) })
    this.input.keyboard.on('keydown-RIGHT',()=>{ this.musicVol = Math.min(1, this.musicVol+0.1); this.music.setVolume(this.musicVol); label.setText(this.text()) })
    this.input.keyboard.on('keydown-UP',   ()=>{ this.sfxVol = Math.min(1, this.sfxVol+0.1); this.game.registry.set('sfxVol', this.sfxVol); label.setText(this.text()) })
    this.input.keyboard.on('keydown-DOWN', ()=>{ this.sfxVol = Math.max(0, this.sfxVol-0.1); this.game.registry.set('sfxVol', this.sfxVol); label.setText(this.text()) })

    this.input.keyboard.once('keydown-P', ()=> this.scene.stop())
    this.input.keyboard.once('keydown-ESC', ()=> this.scene.stop())
  }
  text(){ return `Music Vol: ${this.musicVol.toFixed(1)}  |  SFX Vol: ${this.sfxVol.toFixed(1)}\n←/→ music, ↑/↓ sfx, P or ESC to resume` }
}
