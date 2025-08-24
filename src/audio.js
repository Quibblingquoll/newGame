export function createAudio(scene) {
  const music = scene.sound.add('music', { loop: true, volume: 0.5 })
  const sfx = {
    punch: scene.sound.add('sfx_punch'),
    kick: scene.sound.add('sfx_kick'),
    hit: scene.sound.add('sfx_hit'),
    pickup: scene.sound.add('sfx_pickup')
  }
  return { music, sfx }
}
