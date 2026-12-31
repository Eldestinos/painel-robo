import { test } from 'node:test'
import assert from 'node:assert/strict'
import { casoTrabalhando, casoResolvidos, casoGerente, casoPastas, casoCopiaParada, casoReligado, casoProducao, casoBackup, casoTeste, casoFilaArquivos, casoTravadas, casoVersao, cartaoVigiaHtml, casoCI, casoAtivoSemLinha, casoResolvidosSeguro, entregasDoPlano, notaCorrecao, soNovos, pastaVigia } from './vigia.mjs'

test('1: trabalhando parado ou já na main', () => {
  const r = casoTrabalhando('proj', [{ pasta: 'a', pronto: true, motivoPronto: 'PR 3 já juntado' }, { pasta: 'b', paradoQ: true, ultimaAtiv: '10:00' }, { pasta: 'c' }])
  assert.deepEqual(r.map((x) => [x.tipo, x.seguro]), [['trabalhando-na-main', true], ['trabalhando-parado', false]])
})
test('2: pergunta/proposta já resolvida por PR juntado', () => {
  const entregas = [{ titulo: 'Atualizar plano marcando itens prontos do código', quando: 2000 }]
  const r = casoResolvidos('proj', [{ tipo: 'pergunta', texto: 'Posso atualizar o plano marcando itens prontos do código?' }, { tipo: 'proposta', texto: 'Trocar logotipo da Fulana' }], entregas, 1000)
  assert.equal(r.length, 1); assert.equal(r[0].seguro, true)
})
test('3: gerente parado ou com erro', () => {
  const seg = new Date(2026, 11, 14, 15, 0)
  assert.equal(casoGerente('proj', { quando: new Date(2026, 11, 14, 14, 30).toISOString(), ok: true }, seg).length, 0)
  assert.equal(casoGerente('proj', { quando: new Date(2026, 11, 14, 11, 0).toISOString(), ok: true }, seg)[0].tipo, 'gerente-parado')
  assert.equal(casoGerente('proj', { quando: seg.toISOString(), ok: true, ultimaFalha: { aviso: 'x' } }, seg)[0].tipo, 'gerente-erro')
  assert.equal(casoGerente('proj', null, new Date(2026, 11, 19, 15, 0)).length, 0) // sábado
})
test('4: pasta de trabalho já na main', () => {
  const r = casoPastas('proj', [{ nome: 'x', limpa: true, ancestral: true, naPonta: false }, { nome: 'y', limpa: false, ancestral: true, naPonta: false }, { nome: 'z', limpa: true, ancestral: true, naPonta: true }])
  assert.equal(r.length, 1); assert.match(r[0].texto, /\.trabalho\/x/); assert.equal(r[0].seguro, false)
  const muitas = casoPastas('proj', ['a', 'b', 'c', 'd', 'e'].map((nome) => ({ nome, limpa: true, ancestral: true, naPonta: false })))
  assert.equal(muitas.length, 1, 'cinco pastas juntadas viram um alerta só'); assert.match(muitas[0].texto, /5 pastas .*a, b, c e mais 2/)
})
test('10: plano ou controle lido de fora da pasta do projeto', () => {
  const r = casoCopiaParada({ apelido: 'p', pasta: 'C:/Projetos/x', plano: 'C:/Projetos/x-copia/docs/PLANO.md', controle: 'C:/Projetos/x/docs/CONTROLE.md' })
  assert.deepEqual(r.map((a) => a.tipo), ['copia-parada']); assert.match(r[0].texto, /O plano .*x-copia/)
  assert.equal(casoCopiaParada({ apelido: 'p', pasta: 'C:/Projetos/x', plano: 'docs/PLANO.md' }).length, 0, 'caminho relativo é dentro do projeto')
})
test('12: entregas na main que não estão na produção', () => {
  assert.match(casoProducao('p', 3)[0].texto, /3 entregas .* produção/); assert.equal(casoProducao('p', 0).length, 0)
})
test('13: cópia de segurança atrasada', () => {
  const agora = Date.parse('2026-12-31T12:00:00')
  assert.equal(casoBackup('p', agora - 20 * 3_600_000, agora).length, 0)
  assert.match(casoBackup('p', agora - 3 * 86_400_000, agora)[0].texto, /3 dias/)
  assert.match(casoBackup('p', 0, agora)[0].texto, /nenhuma cópia/)
})
test('14: teste semanal que falhou, que nunca rodou ou que está velho', () => {
  const agora = Date.parse('2026-12-31T12:00:00')
  assert.equal(casoTeste('p', [{ projeto: 'p', quando: '2026-12-30T10:00:00', ok: true }], agora).length, 0)
  assert.match(casoTeste('p', [{ projeto: 'p', quando: '2026-12-30T10:00:00', ok: false, fim: 'erro x' }], agora)[0].texto, /falhou/)
  assert.match(casoTeste('p', [{ projeto: 'p', quando: '2026-12-10T10:00:00', ok: true }], agora)[0].texto, /não roda desde/)
  assert.match(casoTeste('p', [], agora)[0].texto, /nunca rodou/)
})
test('11: programa religado pelo iniciador nas últimas 24 horas', () => {
  const agora = Date.parse('2026-12-31T12:00:00')
  const r = casoReligado([{ quando: '2026-12-29T10:00:00', nome: 'painel' }, { quando: '2026-12-31T09:00:00', nome: 'robô' }], agora)
  assert.equal(r.length, 1); assert.match(r[0].texto, /uma vez .*robô/)
  assert.equal(casoReligado([], agora).length, 0)
})
test('5: tarefa pendente com arquivo inexistente no Escopo', () => {
  const t = [{ id: 'T1', status: ' ', projeto: 'proj', escopo: ['a/ok.mjs', 'a/falta.mjs'] }, { id: 'T2', status: 'x', escopo: ['a/falta.mjs'] }]
  const r = casoFilaArquivos('proj', t, (e) => e === 'a/ok.mjs')
  assert.equal(r.length, 1); assert.match(r[0].texto, /T1.*falta\.mjs/)
})
test('6: tarefa travada e recusada com motivo', () => {
  const t = [{ id: 'T9', status: '!', projeto: 'proj', anotacoes: [{ tipo: 'MOTIVO', texto: 'testes falharam' }] }]
  const r = casoTravadas('proj', t, [{ projeto: 'proj', decisao: 'não pôs (chat)', motivo: 'sem pasta livre', item: 'T10' }, { projeto: 'proj', decisao: 'pôs na fila', motivo: '', item: 'T11' }])
  assert.deepEqual(r.map((x) => x.tipo), ['tarefa-travada', 'tarefa-recusada'])
  assert.match(r[0].texto, /testes falharam/); assert.match(r[1].texto, /sem pasta livre/)
})
test('7: painel mais velho que a main', () => {
  assert.equal(casoVersao({ emUso: 'a', main: 'a' }).length, 0)
  assert.equal(casoVersao({ emUso: 'a', main: 'b', emUsoAncestralDaMain: true }).length, 1)
})
test('cartão: escapa HTML, filtra por projeto, sem innerHTML', () => {
  const res = { quando: new Date().toISOString(), alertas: [{ tipo: 't', projeto: 'proj', texto: '<script>x</script>', sugestao: 's' }, { tipo: 't', projeto: 'outro', texto: 'o', sugestao: 's' }], corrigidos: [] }
  const h = cartaoVigiaHtml(res, 'proj')
  assert.ok(!h.includes('<script>')); assert.ok(h.includes('&lt;script&gt;')); assert.ok(!h.includes('>o<'))
  assert.match(cartaoVigiaHtml(null), /ainda não rodou/)
})

test('pastaVigia fica dentro do repositório e sem %', () => {
  const antes = process.env.PAINEL_VIGIA; delete process.env.PAINEL_VIGIA
  try {
    const p = pastaVigia().replace(/\\/g, '/')
    const raiz = new URL('..', import.meta.url).pathname
    assert.ok(!p.includes('%')); assert.ok(p.toLowerCase().includes('/local/painel')); assert.ok(p.length > 10 && !raiz.includes('\0'))
    assert.ok(p.startsWith(process.cwd().replace(/\\/g, '/').slice(0, 3)))
  } finally { if (antes !== undefined) process.env.PAINEL_VIGIA = antes }
})
test('8: CI da main com erro ou vermelho', () => {
  assert.equal(casoCI('proj', { estado: 'verde' }).length, 0)
  assert.equal(casoCI('proj', { estado: 'sem', semGithub: true }).length, 0)
  assert.equal(casoCI('proj', { estado: 'sem', erro: 'gh falhou' })[0].tipo, 'ci-main-erro')
  const v = casoCI('proj', { estado: 'vermelho', url: 'https://github.com/x/y/actions/runs/1', falhou: ['testes'] })[0]
  assert.equal(v.tipo, 'ci-main-vermelho'); assert.match(v.texto, /https:\/\/github\.com/)
})
test('9: atividade recente com Trabalhando agora vazio', () => {
  const agora = 10_000_000, pastas = [{ nome: 'a', ativaEm: agora - 5 * 60_000 }, { nome: 'b', ativaEm: agora - 60 * 60_000 }]
  assert.equal(casoAtivoSemLinha('proj', pastas, 0, agora)[0].tipo, 'ativo-sem-linha')
  assert.equal(casoAtivoSemLinha('proj', pastas, 1, agora).length, 0)
  assert.equal(casoAtivoSemLinha('proj', [pastas[1]], 0, agora).length, 0)
})
test('2b: item "Feito." do plano cobre pergunta, nunca assunto sensível', () => {
  const plano = '1. Atualizar plano marcando itens prontos do código. **Feito.**\n2. Outra coisa pendente'
  const e = entregasDoPlano(plano); assert.equal(e.length, 1)
  assert.equal(casoResolvidosSeguro('proj', [{ tipo: 'pergunta', texto: 'Posso atualizar plano marcando itens prontos do código?' }], e).length, 1)
  assert.equal(casoResolvidosSeguro('proj', [{ tipo: 'pergunta', texto: 'Posso apagar a senha do banco de produção em produção agora?' }], [{ titulo: 'apagar a senha do banco de produção em produção agora' }]).length, 0)
})
test('correção sozinha só registra; registro só de novos', () => {
  assert.match(notaCorrecao({ tipo: 'gerente-parado' }), /agenda de 2 h/)
  assert.match(notaCorrecao({ tipo: 'pasta-na-main' }), /pastaJaNaMain/)
  assert.equal(notaCorrecao({ tipo: 'outro' }), null)
  const a = { tipo: 't', projeto: 'p', texto: 'x' }
  assert.equal(soNovos([a], { corrigidos: [a] }).length, 0); assert.equal(soNovos([a], null).length, 1)
})
test('cartão do projeto some sem alerta; visão geral mostra "Nenhum alerta"', () => {
  const res = { quando: new Date().toISOString(), alertas: [], corrigidos: [] }
  assert.equal(cartaoVigiaHtml(res, 'proj'), ''); assert.match(cartaoVigiaHtml(res), /Nenhum alerta/)
})
