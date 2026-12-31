/* Limpeza das pastas juntadas: só a que teve trabalho próprio já na main e está limpa. Repositório de mentira. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, basename } from 'node:path'
import { pastasParaLimpar } from './limpar_pastas.mjs'

test('limpar_pastas: entra a juntada e limpa; ficam a recém-criada, a suja e a não juntada', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'limpar-'))
  const g = (cwd, ...a) => execFileSync('git', ['-C', cwd, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { stdio: 'ignore' })
  g(raiz, 'init', '-q', '-b', 'main'); writeFileSync(join(raiz, 'a.txt'), '1'); g(raiz, 'add', '.'); g(raiz, 'commit', '-qm', 'base', '--no-verify')
  const nova = (n) => { g(raiz, 'worktree', 'add', '-q', '-b', n, join(raiz, '.trabalho', n)); return join(raiz, '.trabalho', n) }
  const commit = (p, arq) => { writeFileSync(join(p, arq), 'x'); g(p, 'add', '.'); g(p, 'commit', '-qm', arq, '--no-verify') }
  const juntada = nova('juntada'); commit(juntada, 'j.txt'); g(raiz, 'merge', '-q', '--no-ff', '-m', 'junta', 'juntada')
  const suja = nova('suja'); commit(suja, 's.txt'); g(raiz, 'merge', '-q', '--no-ff', '-m', 'junta', 'suja'); writeFileSync(join(suja, 'solto.txt'), 'x')
  const aberta = nova('aberta'); commit(aberta, 'ab.txt')
  nova('recem')
  g(raiz, 'update-ref', 'refs/remotes/origin/main', 'main')
  assert.deepEqual(pastasParaLimpar(raiz).map((c) => basename(c)), ['juntada'])
})
