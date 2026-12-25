/* Retire a backend venv built on the wrong Python before install/update.
 *
 * Voicebox upstream requires Python >=3.12,<3.13 (app/backend/pyproject.toml)
 * and onnx-asr==0.13.0 needs >=3.11, but Pinokio creates `app/backend/env`
 * with its bundled Python (3.10) when no venv_python is set. Pinokio also
 * reuses an existing env as-is: `venv_python` only applies when it creates
 * one. So a 3.10 env left behind by a failed install would keep failing
 * `uv pip install -r requirements.txt` forever, even after the install
 * script learns to ask for 3.12.
 *
 * This script moves any app/backend/env that is not Python 3.12 aside (one
 * rename: all or nothing, never a half-deleted env) and deletes the retired
 * copy, so the next shell.run step recreates it on 3.12. Only the venv is
 * touched -- app/, models and data beside it are untouched.
 *
 * Lives in the launcher root (not app/) so it survives Reset, which deletes
 * app/ and re-clones it.
 *
 * Usage: node scripts/retire-old-env.js [launcher root]
 * Exit 0: nothing to do, env kept, or env retired. Exit 1: env is the wrong
 * version and could not be moved; nothing was changed.
 */
const fs = require('fs')
const path = require('path')

const WANT = [3, 12]

function envVersion(env) {
  let text
  try {
    text = fs.readFileSync(path.join(env, 'pyvenv.cfg'), 'utf8')
  } catch {
    return null
  }
  // python -m venv writes `version = 3.10.11`; uv writes `version_info = 3.12.7`.
  const match = /^\s*version(?:_info)?\s*=\s*(\d+)\.(\d+)/m.exec(text)
  return match ? [Number(match[1]), Number(match[2])] : null
}

function main(root) {
  const backend = path.join(root, 'app', 'backend')
  const env = path.join(backend, 'env')
  if (!fs.existsSync(env)) {
    console.log('[Voicebox] no backend env yet: nothing to retire.')
    return 0
  }
  const version = envVersion(env)
  if (version && version[0] === WANT[0] && version[1] === WANT[1]) {
    console.log(`[Voicebox] backend env runs Python ${version.join('.')}: kept.`)
    return 0
  }
  const label = version ? `Python ${version.join('.')}` : 'an unrecognised Python version'
  const aside = path.join(backend, `env-python${version ? version.join('.') : 'unknown'}-retired`)
  try {
    fs.rmSync(aside, { recursive: true, force: true })
    fs.renameSync(env, aside)
  } catch (error) {
    console.log(`[Voicebox] backend env runs ${label}, but Voicebox needs Python 3.12 and the env ` +
                `could not be moved aside (${error.code || error.message}). Nothing was changed. ` +
                `Stop the app if it is running, then click Install again.`)
    console.log('Error: could not retire wrong-Python backend env')
    return 1
  }
  console.log(`[Voicebox] backend env ran ${label}; Voicebox needs Python 3.12. ` +
              'Retired it aside -- the next step recreates it on Python 3.12.')
  try {
    fs.rmSync(aside, { recursive: true, force: true, maxRetries: 3 })
  } catch {
    // Only disk space is at stake: the retired copy is removed next time.
  }
  return 0
}

if (require.main === module) {
  process.exitCode = main(path.resolve(process.argv[2] || path.join(__dirname, '..')))
}

module.exports = { envVersion, main }
