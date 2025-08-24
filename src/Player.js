import { clamp, within } from './utils/math.js'

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, textureKey, anims) {
    super(scene, x, y, textureKey)
    scene.add.existing(this)
    scene.physics.add.existing(this)

    this.setCollideWorldBounds(true)
    this.speed = 220
    this.jumpSpeed = -520
    this.attackCooldown = 0
    this.combo = 0
    this.iframes = 0
    this.throwing = false
    this.facing = 1
    this.animsCfg = anims
    this.body.setSize(24, 40).setOffset(20, 16)
  }

  update(cursors, keys) {
    const onGround = this.body.blocked.down
    let vx = 0, vy = this.body.velocity.y

    if (keys.left?.isDown) vx -= this.speed
    if (keys.right?.isDown) vx += this.speed

    // belt lane clamp (fake depth via y movement)
    if (keys.up?.isDown) this.y = clamp(this.y - 2, 340, 420)
    if (keys.down?.isDown) this.y = clamp(this.y + 2, 340, 420)

    if ((keys.jump?.isDown) && onGround) vy = this.jumpSpeed

    this.setVelocity(vx, vy)

    if (vx !== 0) this.facing = vx > 0 ? 1 : -1
    this.setFlipX(this.facing < 0)

    // attacks
    if (this.attackCooldown > 0) this.attackCooldown--
    if (this.iframes > 0) this.iframes--

    if (Phaser.Input.Keyboard.JustDown(keys.light) && this.attackCooldown === 0) {
      this.playOnce('player_punch')
      this.attackCooldown = 18
      this.combo = Math.min(3, this.combo + 1)
    }
    if (Phaser.Input.Keyboard.JustDown(keys.heavy) && this.attackCooldown === 0) {
      if (!onGround && Math.abs(vx) > 10) {
        this.playOnce('player_jumpkick')
      } else {
        this.playOnce('player_kick')
      }
      this.attackCooldown = 26
      this.combo = 0
    }
    if (Phaser.Input.Keyboard.JustDown(keys.grab) && this.attackCooldown === 0) {
      this.playOnce('player_grab')
      this.throwing = true
      this.attackCooldown = 22
      this.scene.time.delayedCall(100, () => this.throwing = false)
    }

    // animate move
    if (!this.anims.isPlaying || ['player_idle','player_walk','player_run','player_jump','player_fall'].includes(this.anims.currentAnim?.key)) {
      if (!onGround) {
        this.playIfNot('player_jump')
      } else if (Math.abs(vx) > 200) {
        this.playIfNot('player_run')
      } else if (Math.abs(vx) > 10) {
        this.playIfNot('player_walk')
      } else {
        this.playIfNot('player_idle')
      }
    }
  }

  damage(amount, kbX=0) {
    if (this.iframes > 0) return
    this.scene.hitstop(60)
    this.scene.cameras.main.shake(60, 0.002)
    this.scene.playerHP = Math.max(0, this.scene.playerHP - amount)
    this.iframes = 50
    this.setVelocityX(kbX)
    this.playOnce('player_hurt')
  }

  playIfNot(key) {
    if (this.anims.currentAnim?.key !== key) this.play(key, true)
  }
  playOnce(key) {
    this.play(key, true)
  }
}
