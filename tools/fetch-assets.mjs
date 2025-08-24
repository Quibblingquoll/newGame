/**
 * Fetch CC0/attribution-friendly assets into ./assets and generate a manifest.
 * If a host blocks automated download, the script prints manual fallback steps.
 */
import fs from 'fs'
import fsp from 'fs/promises'
import path from 'path'
import fetch from 'node-fetch'
import AdmZip from 'adm-zip'

const ROOT = path.resolve('.')
const A = p => path.join(ROOT, p)

const SOURCES = {
  // CC0 sprites by Chasersgaming (OpenGameArt)
  playerZip: 'https://opengameart.org/sites/default/files/sms_ranger_free_files.zip',
  enemy1Zip: 'https://opengameart.org/sites/default/files/SMS%20BRAWLER%20Character%20Renegade%20FREE%20FILES.zip',
  enemy2Zip: 'https://opengameart.org/sites/default/files/nes_soldier_free_files.zip',
  // CC0 parallax background
  bgZip: 'https://opengameart.org/sites/default/files/citybackground_0.zip', // OGA may rename; fallback below
  bgZipFallback: 'https://opengameart.org/sites/default/files/citybackground.zip',
  // CC0 SFX + music
  kenneyImpact: 'https://kenney.nl/content/asset-pack/impact-sounds.zip', // Kenney mirrors download
  musicMain: 'https://freepd.com/music/Bit%20Bit%20Loop.mp3'
}

async function ensureDirs() {
  await fsp.mkdir(A('assets/sprites/player'), { recursive: true })
  await fsp.mkdir(A('assets/sprites/enemies'), { recursive: true })
  await fsp.mkdir(A('assets/backgrounds/parallax/city'), { recursive: true })
  await fsp.mkdir(A('assets/pickups'), { recursive: true })
  await fsp.mkdir(A('assets/audio/music'), { recursive: true })
  await fsp.mkdir(A('assets/audio/sfx'), { recursive: true })
  await fsp.mkdir(A('tools/tmp'), { recursive: true })
  // tiny built-in icons for pickups
  await fsp.writeFile(A('assets/pickups/hp.png'), Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAJFBMVEUAAAD///////////////////////////////8AAAD///8fF6T/AAAACnRSTlMAI+o6m8o2l3yF0m7p8wAAAEFJREFUCNdjYGBgYGBgMDABxgYGBmYQEGBgQBBAIIMFQBAFQ8wNQqgYgYQ0kDAwMDcwAF4gkA8w0Q2cQACpZgMBgAABb+CRmxeArqQAAAABJRU5ErkJggg==',
    'base64'
  ))
  await fsp.writeFile(A('assets/pickups/dmg.png'), Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQBAMAAADt3eJSAAAAIVBMVEUAAAD///////////////////////////////////////////////////9qZrG2AAAACnRSTlMAI+o6m8o2l3yF0m7p8wAAAD9JREFUCNdjYGBgYGBgMDABxgYGBmYQEGDg4AABgAQgQwQABQ8wNQqgYgYQ0kDAwMDcwAF4gkA8w0Q2cQACpZgMBgAABH0CR1hVv8hAAAAAElFTkSuQmCC',
    'base64'
  ))
}

async function dl(url, outPath) {
  const res = await fetch(url)
  if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + url)
  const buf = Buffer.from(await res.arrayBuffer())
  await fsp.writeFile(outPath, buf)
  return outPath
}

function unzipTo(zipPath, outDir) {
  const zip = new AdmZip(zipPath)
  zip.extractAllTo(outDir, true)
  return outDir
}

// heuristic: find files with these keywords
function findByKeywords(dir, keywords) {
  const files = fs.readdirSync(dir).map(f => path.join(dir, f))
  const hits = {}
  keywords.forEach(k => {
    const hit = files.find(f => f.toLowerCase().includes(k))
    if (hit) hits[k] = hit.replace(ROOT + path.sep, '')
  })
  return hits
}

async function main() {
  await ensureDirs()
  const tmp = A('tools/tmp')

  // Download sprites zips
  const playerZip = await dl(SOURCES.playerZip, path.join(tmp, 'player.zip')).catch(e=>null)
  const enemy1Zip = await dl(SOURCES.enemy1Zip, path.join(tmp, 'enemy1.zip')).catch(e=>null)
  const enemy2Zip = await dl(SOURCES.enemy2Zip, path.join(tmp, 'enemy2.zip')).catch(e=>null)

  // Background (try main, then fallback)
  let bgZipPath = null
  try { bgZipPath = await dl(SOURCES.bgZip, path.join(tmp, 'bg.zip')) } catch(e) {
    try { bgZipPath = await dl(SOURCES.bgZipFallback, path.join(tmp, 'bg.zip')) } catch(e2) {}
  }

  // Kenney SFX
  const sfxZip = await dl(SOURCES.kenneyImpact, path.join(tmp, 'impact.zip')).catch(e=>null)

  // Music
  const musicBuf = await dl(SOURCES.musicMain, A('assets/audio/music/bit-bit-loop.mp3')).catch(e=>null)

  // Unpack & organise
  if (playerZip) unzipTo(playerZip, path.join(tmp, 'player'))
  if (enemy1Zip) unzipTo(enemy1Zip, path.join(tmp, 'enemy1'))
  if (enemy2Zip) unzipTo(enemy2Zip, path.join(tmp, 'enemy2'))
  if (bgZipPath) unzipTo(bgZipPath, path.join(tmp, 'bg'))
  if (sfxZip) unzipTo(sfxZip, path.join(tmp, 'sfx'))

  // Move candidate player frames
  const pHits = findByKeywords(path.join(tmp, 'player'), ['idle','walk','run','jump','punch','kick','jump_kick','jumpkick','hurt','dead'])
  const e1Hits = findByKeywords(path.join(tmp, 'enemy1'), ['idle','walk','run','punch','kick','jump','jump_kick','jumpkick','hurt','dead'])
  const e2Hits = findByKeywords(path.join(tmp, 'enemy2'), ['idle','walk','run','punch','kick','jump','jump_kick','jumpkick','hurt','dead'])

  const first = o => Object.values(o)[0]

  // Choose player = Ranger; enemies = Renegade + Soldier (use whichever had better hits)
  function copyHit(hits, key, dst) {
    const candKeys = Array.isArray(key) ? key : [key]
    const f = candKeys.map(k=>hits[k]).find(Boolean)
    if (!f) return null
    const name = key.toString().replace(',','_')
    const out = A(path.join(dst, `${name}.png`))
    fs.copyFileSync(A(f), out)
    return out.replace(ROOT + path.sep, '')
  }

  const outPlayerDir = 'assets/sprites/player'
  const outEnemyDir = 'assets/sprites/enemies'

  const player = {
    idle: copyHit(pHits, 'idle', outPlayerDir) || copyHit(e1Hits, 'idle', outPlayerDir) || copyHit(e2Hits, 'idle', outPlayerDir),
    walk: copyHit(pHits, 'walk', outPlayerDir) || copyHit(e1Hits, 'walk', outPlayerDir) || copyHit(e2Hits, 'walk', outPlayerDir),
    run:  copyHit(pHits, 'run',  outPlayerDir) || undefined,
    jump: copyHit(pHits, 'jump', outPlayerDir) || undefined,
    punch: copyHit(pHits, 'punch', outPlayerDir) || copyHit(e1Hits, 'punch', outPlayerDir),
    kick: copyHit(pHits, 'kick', outPlayerDir) || copyHit(e1Hits, 'kick', outPlayerDir),
    jumpkick: copyHit(pHits, ['jump_kick','jumpkick'], outPlayerDir) || undefined,
    hurt: copyHit(pHits, 'hurt', outPlayerDir) || undefined
  }

  const enemySrc = Object.keys(e1Hits).length ? e1Hits : e2Hits
  const enemy = {
    idle: copyHit(enemySrc, 'idle', outEnemyDir),
    walk: copyHit(enemySrc, 'walk', outEnemyDir),
    punch: copyHit(enemySrc, 'punch', outEnemyDir) || copyHit(enemySrc, 'kick', outEnemyDir),
    kick: copyHit(enemySrc, 'kick', outEnemyDir) || undefined,
    hurt: copyHit(enemySrc, 'hurt', outEnemyDir) || undefined,
    dead: copyHit(enemySrc, 'dead', outEnemyDir) || undefined
  }

  // Background layers: copy every PNG
  const bgDir = A('assets/backgrounds/parallax/city')
  if (fs.existsSync(path.join(tmp,'bg'))) {
    for (const f of fs.readdirSync(path.join(tmp,'bg'))) {
      if (f.toLowerCase().endswith('.png')) {
        fs.copyFileSync(path.join(tmp,'bg',f), path.join(bgDir, f))
      }
    }
  }

  // SFX: pick a handful of impacts
  const sfxDir = path.join(tmp, 'sfx')
  let sfx = {}
  if (fs.existsSync(sfxDir)) {
    const files = fs.readdirSync(sfxDir).filter(f=>/\.(wav|ogg|mp3)$/i.test(f))
    // crude mapping by filename substring
    function pick(sub, fallbackIdx) {
      const m = files.find(f => f.toLowerCase().includes(sub))
      return m ? path.join(sfxDir, m) : path.join(sfxDir, files[fallbackIdx % files.length] || files[0])
    }
    sfx = {
      punch: pick('impact', 0),
      kick: pick('heavy', 1),
      hit: pick('metal', 2),
      pickup: pick('switch', 3)
    }
    for (const [k, src] of Object.entries(sfx)) {
      fs.copyFileSync(src, A('assets/audio/sfx/' + k + path.extname(src).toLowerCase()))
      sfx[k] = 'assets/audio/sfx/' + k + path.extname(src).toLowerCase()
    }
  } else {
    sfx = {
      punch: 'assets/audio/sfx/punch.wav',
      kick: 'assets/audio/sfx/kick.wav',
      hit: 'assets/audio/sfx/hit.wav',
      pickup: 'assets/audio/sfx/pickup.wav'
    }
  }

  // Backgrounds list (sorted)
  let backgrounds = []
  if (fs.existsSync(bgDir)) {
    backgrounds = fs.readdirSync(bgDir)
      .filter(f=>f.toLowerCase().endswith('.png'))
      .sort()
      .map(f=>'assets/backgrounds/parallax/city/' + f)
  }

  // Write manifest
  const manifest = {
    player,
    enemy,
    backgrounds,
    music: { main: 'assets/audio/music/bit-bit-loop.mp3' },
    sfx
  }
  await fsp.writeFile(A('assets/manifest.json'), JSON.stringify(manifest, null, 2))

  console.log('✔ Assets fetched. Manifest written to assets/manifest.json')
  if (!player.idle || backgrounds.length === 0) {
    console.log('\nSome assets didn\'t auto-map. If downloads failed, manually download these and drop zips into tools/tmp/:')
    console.log('- Ranger SMS (CC0): https://opengameart.org/content/brawler-asset-character-ranger-sms')
    console.log('- Renegade SMS (CC0): https://opengameart.org/content/brawler-asset-character-renegade-sms')
    console.log('- Soldier NES (CC0): https://opengameart.org/content/brawler-asset-character-soldier-nes')
    console.log('- Parallax City (CC0): https://opengameart.org/content/parallax-city-night-4-colors')
    console.log('- Kenney Impact SFX (CC0): https://kenney.nl/assets/impact-sounds')
  }
}

main().catch(err=>{
  console.error('Asset fetch failed:', err.message)
  process.exit(1)
})
