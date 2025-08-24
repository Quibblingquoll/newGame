import { within } from './utils/math.js'

export default class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, def) {
    super(scene, x, y, def.key)
    scene.add.existing(this)
    scene.physics.add.existing(this)

    this.setCollideWorldBounds(true)
    this.speed = def.speed || 120
    this.hp = def.hp || 3
    this.score = def.score || 100
    this.facing = 1
    this.state = 'idle' // idle->approach->attack->stagger->dead
    this.cooldown = 0
    this.body.setSize(24, 40).setOffset(20, 16)
  }

  update(target) {
    if (this.state === 'dead') return
    if (this.cooldown > 0) this.cooldown--

    const dx = target.x - this.x
    this.facing = dx > 0 ? 1 : -1
    this.setFlipX(this.facing < 0)

    const dist = Math.abs(dx)

    if (this.state === 'stagger') {
      if (this.cooldown <= 0) this.state = 'approach'
      return
    }

    if (dist > 60) {
      this.state = 'approach'
      this.setVelocityX(this.speed * Math.sign(dx))
      this.play('enemy_walk', true)
    } else {
      this.setVelocityX(0)
      if (this.cooldown === 0) {
        this.state = 'attack'
        this.play('enemy_attack', true)
        this.scene.time.delayedCall(200, () => {
          if (within(this, target, 60)) target.damage(1, 180 * this.facing)
        })
        this.cooldown = 50
        this.state = 'idle'
      } else {
        this.play('enemy_idle', true)
      }
    }
  }

  hit(dmg, kbX=0) {
    if (this.state === 'dead') return
    this.scene.hitstop(40)
    this.hp -= dmg
    if (this.hp <= 0) {
      this.state = 'dead'
      this.play('enemy_dead')
      this.disableBody(true, false)
      this.setVelocity(0,0)
      this.scene.addScore(this.score)
      this.scene.time.delayedCall(400, () => this.destroy())
    } else {
      this.state = 'stagger'
      this.play('enemy_hurt')
      this.setVelocityX(kbX)
      this.cooldown = 40
    }
  }
}
