import UI from '../UI.js'
import Player from '../Player.js'
import Enemy from '../Enemy.js'
import { BELT, CONTROLS } from '../config.js'

export default class Game extends Phaser.Scene {
  constructor(){ super('Game') }

  create(){
    // manifest from Preload
    this.mf = this.cache.json.get('manifest')

    // world
    this.physics.world.setBounds(0, 0, 4000, 540)

    // backgrounds
    this.bg = this.add.container(0,0)
    this.mf.backgrounds.forEach((_, i) => {
      const img = this.add.image(0,0,`bg${i}`).setOrigin(0,0).setScrollFactor(0)
      img.setData('parallax', 0.1 + i * 0.15)
      this.bg.add(img)
    })

    // ground (invisible collider)
    const ground = this.add.rectangle(0, 460, 4000, 80, 0x000000, 0).setOrigin(0)
    this.physics.add.existing(ground, true)

    // player
    this.player = new Player(this, 80, 420, 'player_idle', {})
    this.physics.add.collider(this.player, ground)

    // cameras
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1, -200, 120)
    this.cameras.main.setDeadzone(200, 200)

    // input
    const input = this.input.keyboard
    this.keys = {
      left: input.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: input.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      up: input.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      down: input.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      jump: input.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      light: input.addKey(Phaser.Input.Keyboard.KeyCodes.J),
      heavy: input.addKey(Phaser.Input.Keyboard.KeyCodes.K),
      grab: input.addKey(Phaser.Input.Keyboard.KeyCodes.L),
      pause: input.addKey(Phaser.Input.Keyboard.KeyCodes.P)
    }

    // audio
    this.music = this.sound.add('music', { loop: true, volume: 0.5 })
    this.music.play()
    this.registry.set('sfxVol', 0.8)

    this.sfx = {
      punch: this.sound.add('sfx_punch'),
      kick: this.sound.add('sfx_kick'),
      hit: this.sound.add('sfx_hit'),
      pickup: this.sound.add('sfx_pickup')
    }

    // HUD
    this.ui = new UI(this)
    this.playerHP = 6
    this.playerLives = 3
    this.score = 0
    this.wave = 1

    // enemy group
    this.enemies = this.physics.add.group()
    this.spawnWave(1)

    // combat overlap
    this.physics.add.overlap(this.player, this.enemies, (player, enemy) => {
      // deal damage if attacking / grabbed
      const cur = this.player.anims.currentAnim?.key || ''
      if (cur.startsWith('player_punch') || cur.startsWith('player_kick') || cur.startsWith('player_jumpkick')) {
        const dmg = cur.includes('kick') ? 2 : 1
        enemy.hit(dmg, 220 * this.player.facing)
        this.addScore(10)
        this.events.emit('hit')
        this.sfx.hit.setVolume(this.registry.get('sfxVol')).play()
      } else if (this.player.throwing) {
        enemy.hit(2, 320 * this.player.facing)
        this.player.throwing = false
        this.sfx.hit.setVolume(this.registry.get('sfxVol')).play()
      }
    })

    // pickups
    this.pickups = this.physics.add.group()
    this.spawnPickups()
    this.physics.add.overlap(this.player, this.pickups, (_p, item) => {
      if (item.name === 'hp') this.playerHP = Math.min(6, this.playerHP + 2)
      if (item.name === 'dmg') this.damageBoost = this.time.now + 6000
      this.sfx.pickup.setVolume(this.registry.get('sfxVol')).play()
      item.destroy()
    })

    // pause
    this.input.keyboard.on('keydown-P', ()=> this.scene.launch('Pause', { music: this.music, sfxVol: this.registry.get('sfxVol') }))

    // gamepad (basic)
    this.input.gamepad.on('connected', pad => {
      this.pad = pad
    })
  }

  spawnWave(n){
    // simple lane-based spawn
    const defs = [
      { key: 'enemy_idle', hp: 3, speed: 100, score: 100 },
      { key: 'enemy_idle', hp: 4, speed: 120, score: 120 },
      { key: 'enemy_idle', hp: 5, speed: 140, score: 150 }
    ]
    for (let i=0;i<n+2;i++){
      const d = defs[Phaser.Math.Between(0, defs.length-1)]
      const e = new Enemy(this, Phaser.Math.Between(600, 1000) + i*120, Phaser.Math.Between(360, 420), d)
      this.enemies.add(e)
    }
  }

  spawnPickups(){
    const hp = this.add.image(700, 420, 'hp_pickup').setScale(0.8)
    this.physics.add.existing(hp)
    hp.body.setAllowGravity(false)
    hp.name = 'hp'
    this.pickups.add(hp)

    const dmg = this.add.image(1200, 420, 'dmg_pickup').setScale(0.8)
    this.physics.add.existing(dmg)
    dmg.body.setAllowGravity(false)
    dmg.name = 'dmg'
    this.pickups.add(dmg)
  }

  addScore(v){ this.score += v }

  hitstop(ms){
    const t = this.time.timeScale
    this.time.timeScale = 0.0001
    this.time.delayedCall(ms, ()=> this.time.timeScale = t)
  }

  update(){
    // parallax
    const camX = this.cameras.main.scrollX
    this.bg.iterate(child => {
      const p = child.getData('parallax')
      child.x = -camX * p
    })

    // player update
    this.player.update({
      left: this.keys.left, right: this.keys.right, up: this.keys.up, down: this.keys.down,
      jump: this.keys.jump, light: this.keys.light, heavy: this.keys.heavy, grab: this.keys.grab
    })

    // enemies
    this.enemies.children.iterate(e => e && e.update(this.player))

    // UI
    this.ui.setHealth(this.playerHP / 6)
    this.ui.setMeta(this.score, this.wave, this.playerLives)

    // fail
    if (this.playerHP <= 0) {
      this.music.stop()
      this.scene.start('GameOver', { score: this.score })
    }
  }
}
