/* O iniciador religa o programa que parou de responder. Programa de mentira: atende uma vez e trava para sempre. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

test('iniciar: quem fica 3 vezes sem responder é desligado e ligado de novo', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'saude-'))
  const falso = join(dir, 'trava.mjs')
  writeFileSync(falso, `import http from 'node:http'
// No Windows, matar o iniciador não mata os filhos: o programa de mentira se desliga sozinho.
setTimeout(() => process.exit(0), 15000)
const s = http.createServer(() => { const fim = Date.now() + 8000; while (Date.now() < fim) {} process.exit(0) })
s.listen(0, '127.0.0.1', () => console.log('ligado em http://127.0.0.1:' + s.address().port + '/'))`)
  const f = spawn(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), '..', 'iniciar.mjs')],
    { env: { ...process.env, SAUDE_TESTE_ARQ: falso, SAUDE_INTERVALO_MS: '300', SAUDE_ESPERA_MS: '200' } })
  let saida = ''
  f.stdout.on('data', (d) => { saida += d })
  try {
    const fim = Date.now() + 20000
    while (Date.now() < fim && (saida.match(/ligado em/g) || []).length < 2) await new Promise((r) => setTimeout(r, 100))
    assert.match(saida, /3 vezes sem responder/)
    assert.equal((saida.match(/ligado em/g) || []).length >= 2, true, 'o programa travado foi ligado de novo')
  } finally { f.kill() }
})
