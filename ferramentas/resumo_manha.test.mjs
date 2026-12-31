import { test } from 'node:test'
import assert from 'node:assert/strict'
import { esperando, montar } from './resumo_manha.mjs'

test('resumo da manhã: só os itens abertos de "Esperando por", pelo título', () => {
  const itens = esperando('## Esperando por você\n- [ ] **Cofre** — testar\n- [x] **Feito** — ok\n- [ ] sem negrito\n## Já decidido\n- [ ] não conta\n')
  assert.deepEqual(itens, ['Cofre', 'sem negrito'])
  assert.equal(montar([{ nome: 'Mundi', itens: ['a', 'b', 'c'] }, { nome: 'Pista', itens: [] }]), 'Bom dia. Esperando por você:\nMundi: 3 (a; b; e mais 1)')
  assert.match(montar([{ nome: 'Pista', itens: [] }]), /Nada esperando/)
})
