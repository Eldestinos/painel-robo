/* Quadro das decisões paradas de todos os projetos, da mais antiga para a mais nova. Só leitura.
   O item é o "- [ ]" da seção "Esperando por ..." do controle; a idade é a do commit da branch principal em que
   o título apareceu pela primeira vez (o controle não guarda data). Sem achar o commit, a idade fica em branco.
   A busca da data roda por trás (em repositório grande leva segundos por título): enquanto não volta, a idade fica em branco. */
import { execFile } from 'node:child_process'
import path from 'node:path'
import { esperando, lerControle } from '../ferramentas/resumo_manha.mjs'

const git = (cwd, args) => new Promise((ok) => execFile('git', ['-C', cwd, ...args], { encoding: 'utf8', timeout: 8000, windowsHide: true }, (e, saida) => ok(e ? '' : saida.trim())))
let fila = Promise.resolve() // um git por vez
export const datasProntas = () => fila
const desdeQuando = new Map() // título não muda de data: pergunta-se ao git uma vez só por título

export function ordenar(itens, agora = Date.now()) {
  return itens.map((i) => ({ ...i, dias: i.desde ? Math.floor((agora - i.desde) / 86_400_000) : null }))
    .sort((a, b) => (a.desde ?? Infinity) - (b.desde ?? Infinity))
}

export function decisoesParadas(lista, agora = Date.now()) {
  const itens = []
  for (const p of (lista || []).filter((x) => x.pasta && x.controle)) {
    const rel = path.relative(p.pasta, path.resolve(p.pasta, p.controle)).replace(/\\/g, '/')
    for (const titulo of esperando(lerControle(p))) {
      const chave = `${p.apelido}|${titulo}`
      if (!desdeQuando.has(chave)) {
        desdeQuando.set(chave, null)
        if (!rel.startsWith('..')) fila = fila.then(async () => {
          desdeQuando.set(chave, Number((await git(p.pasta, ['log', '--reverse', '--format=%ct', '-S', titulo, 'origin/main', '--', rel])).split('\n')[0]) * 1000 || null)
        })
      }
      itens.push({ projeto: p.nome || p.apelido, apelido: p.apelido, titulo, desde: desdeQuando.get(chave) })
    }
  }
  return ordenar(itens, agora)
}
