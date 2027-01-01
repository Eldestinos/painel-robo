import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ordenar, decisoesParadas, datasProntas } from './decisoes.mjs'

test('decisões paradas: a mais antiga primeiro, sem data por último, com os dias contados', () => {
  const agora = Date.parse('2026-12-31T12:00:00Z')
  const r = ordenar([{ titulo: 'nova', desde: agora - 2 * 86_400_000 }, { titulo: 'sem data', desde: null }, { titulo: 'velha', desde: agora - 40 * 86_400_000 }], agora)
  assert.deepEqual(r.map((x) => [x.titulo, x.dias]), [['velha', 40], ['nova', 2], ['sem data', null]])
})

test('decisões paradas: a data é buscada por trás, sem travar, e aparece na vez seguinte', async () => {
  const d = mkdtempSync(join(tmpdir(), 'decisoes-'))
  const g = (...a) => execFileSync('git', ['-C', d, ...a], { stdio: 'ignore' })
  try {
    g('init', '-q'); g('config', 'user.email', 't@t'); g('config', 'user.name', 't')
    writeFileSync(join(d, 'CONTROLE.md'), '## Esperando por você\n- [ ] **Escolher a cor** — azul ou verde\n')
    g('add', '.'); g('commit', '-qm', 'x'); g('update-ref', 'refs/remotes/origin/main', 'HEAD')
    const lista = [{ apelido: 't', pasta: d, controle: 'CONTROLE.md' }]
    const antes = decisoesParadas(lista)
    assert.equal(antes.length, 1)
    assert.equal(antes[0].desde, null)
    await datasProntas()
    assert.equal(decisoesParadas(lista)[0].dias, 0)
  } finally { rmSync(d, { recursive: true, force: true }) }
})
