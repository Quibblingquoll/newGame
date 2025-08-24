export default class Menu extends Phaser.Scene {
  constructor(){ super('Menu') }
  create(){
    const { width, height } = this.scale
    this.add.text(width/2, height/2-40, 'STEEL DRAGON', { fontSize: 42, fontFamily: 'monospace' }).setOrigin(0.5)
    this.add.text(width/2, height/2+10, 'Press ENTER to Start', { fontSize: 18 }).setOrigin(0.5)

    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('Game'))
  }
}
