import Phaser from 'phaser'
import { gameConfig } from './config.js'
import Boot from './scenes/Boot.js'
import Preload from './scenes/Preload.js'
import Menu from './scenes/Menu.js'
import Game from './scenes/Game.js'
import Pause from './scenes/Pause.js'
import GameOver from './scenes/GameOver.js'

const config = gameConfig({
  parent: 'game',
  width: 960,
  height: 540,
  backgroundColor: '#0b0e14',
  scene: [Boot, Preload, Menu, Game, Pause, GameOver]
})

new Phaser.Game(config)
