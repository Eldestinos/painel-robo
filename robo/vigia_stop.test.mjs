import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const vigia = join(dirname(fileURLToPath(import.meta.url)), 'vigia_stop.mjs')

test('vigia: teste que não tem como rodar libera; teste vermelho continua barrando', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'vigia-')), dados = join(raiz, 'dados'), principal = join(raiz, 'principal'), pasta = join(raiz, 'tarefa')
  const git = (...a) => execFileSync('git', ['-C', principal, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { stdio: 'ignore' })
  execFileSync('git', ['init', '-q', principal]); git('commit', '--allow-empty', '-m', '1'); git('worktree', 'add', '-q', pasta)
  const roda = (codigo, texto = '') => {
    writeFileSync(join(raiz, 't.mjs'), `console.log(${JSON.stringify(texto)}); process.exit(${codigo})`)
    return spawnSync(process.execPath, [vigia], { input: '{}', env: { ...process.env, CLAUDE_PROJECT_DIR: pasta, ROBO_DADOS: dados, VIGIA_TESTE: `node "${join(raiz, 't.mjs')}"` } }).status
  }
  assert.equal(roda(1, 'python.exe: No module named pytest'), 0)
  assert.equal(roda(1, 'FAILED test_x'), 2)
  assert.equal(roda(4), 2)                       // sem .env em lugar nenhum: segue barrando
  writeFileSync(join(principal, '.env'), 'A=1')
  assert.equal(roda(4), 0)                       // o .env existe só na principal: não tem como rodar aqui
  rmSync(raiz, { recursive: true, force: true })
})
