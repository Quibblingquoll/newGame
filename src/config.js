export function gameConfig(overrides = {}) {
  return {
    type: Phaser.AUTO,
    pixelArt: true,
    roundPixels: true,
    physics: {
      default: 'arcade',
      arcade: { gravity: { y: 1200 }, debug: false }
    },
    input: { gamepad: true },
    ...overrides
  }
}

export const BELT = {
  yMin: 340, // lane floor
  yMax: 420  // depth of belt
}

export const CONTROLS = {
  left: ['LEFT', 'A'],
  right: ['RIGHT', 'D'],
  up: ['UP', 'W'],
  down: ['DOWN', 'S'],
  jump: ['SPACE', 'W'],
  light: ['J', 'Z'],
  heavy: ['K', 'X'],
  grab:  ['L', 'C'],
  pause: ['P', 'ESC']
}
