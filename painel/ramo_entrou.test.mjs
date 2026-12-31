import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ramoJaEntrou, refDaBase } from './gerar_painel.mjs'

test('ramo parado só conta se não foi para a produção nem para a principal', async () => {
  const d = mkdtempSync(join(tmpdir(), 'ramo-'))
  const g = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'core.hooksPath=', ...a], { cwd: d, stdio: 'pipe' })
  const salva = (arq) => { writeFileSync(join(d, arq), arq); g('add', arq); g('commit', '-qm', arq) }
  try {
    g('init', '-qb', 'main'); salva('base')
    g('checkout', '-qb', 'x'); salva('novo')
    assert.equal(await ramoJaEntrou(d, 'main'), false)
    g('update-ref', 'refs/remotes/origin/producao', 'HEAD')
    assert.equal(await ramoJaEntrou(d, 'main'), true)
    g('update-ref', '-d', 'refs/remotes/origin/producao')
    assert.equal(await ramoJaEntrou(d, 'nao-existe'), null)
    g('checkout', '-q', 'main'); salva('outro'); g('cherry-pick', 'x'); g('checkout', '-q', 'x')
    assert.equal(await ramoJaEntrou(d, 'main'), true)
  } finally { rmSync(d, { recursive: true, force: true }) }
})

test('entrega para a produção se compara com a produção', () => {
  assert.equal(refDaBase('producao', 'origin/main'), 'origin/producao')
  assert.equal(refDaBase('main', 'origin/main'), 'origin/main')
  assert.equal(refDaBase(undefined, 'origin/main'), 'origin/main')
})
