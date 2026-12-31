import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ordenar } from './decisoes.mjs'

test('decisões paradas: a mais antiga primeiro, sem data por último, com os dias contados', () => {
  const agora = Date.parse('2026-12-31T12:00:00Z')
  const r = ordenar([{ titulo: 'nova', desde: agora - 2 * 86_400_000 }, { titulo: 'sem data', desde: null }, { titulo: 'velha', desde: agora - 40 * 86_400_000 }], agora)
  assert.deepEqual(r.map((x) => [x.titulo, x.dias]), [['velha', 40], ['nova', 2], ['sem data', null]])
})
