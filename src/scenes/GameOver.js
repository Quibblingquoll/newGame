export default class GameOver extends Phaser.Scene {
  constructor(){ super('GameOver') }
  create(data){
    const { width, height } = this.scale
    this.add.text(width/2, height/2-40, 'Game Over', { fontSize: 42, fontFamily: 'monospace' }).setOrigin(0.5)
    this.add.text(width/2, height/2+10, `Score: ${data.score||0}\nPress ENTER to retry`, { fontSize: 18, align:'center' }).setOrigin(0.5)
    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('Game'))
  }
}
