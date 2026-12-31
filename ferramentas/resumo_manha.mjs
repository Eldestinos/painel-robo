// Resumo da manhã: o que espera a pessoa em cada projeto, em poucas linhas (para mandar ao celular).
//   node ferramentas/resumo_manha.mjs            o resumo inteiro
//   node ferramentas/resumo_manha.mjs --curto    uma linha, para a notificação
// Sem IA e sem rede: lê a seção "Esperando por ..." do controle de cada projeto, da origin/main quando o
// arquivo é do projeto (o que já foi juntado), senão do disco. Só títulos: o controle não tem dado de cliente.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** Itens abertos ("- [ ]") da seção "## Esperando por ...": só o título em negrito, ou o começo da linha. */
export function esperando(texto) {
  const itens = []; let dentro = false;
  for (const l of String(texto || "").split(/\r?\n/)) {
    if (/^##\s/.test(l)) { dentro = /^##\s+Esperando por/i.test(l); continue; }
    const m = dentro && /^\s*[-*]\s+\[ \]\s+(.+)$/.exec(l);
    if (m) itens.push((/^\*\*(.+?)\*\*/.exec(m[1])?.[1] || m[1]).slice(0, 60));
  }
  return itens;
}

export function montar(projetos) {
  const com = projetos.filter((p) => p.itens.length);
  if (!com.length) return "Bom dia. Nada esperando por você nos projetos.";
  return "Bom dia. Esperando por você:\n" + com.map((p) =>
    `${p.nome}: ${p.itens.length} (${p.itens.slice(0, 2).join("; ")}${p.itens.length > 2 ? "; e mais " + (p.itens.length - 2) : ""})`).join("\n");
}

const git = (cwd, a) => { try { return execFileSync("git", ["-C", cwd, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { return ""; } };

/** O controle que vale: o do disco, salvo se a origin/main tiver um commit mais novo do arquivo (pasta atrasada). */
export function lerControle(p) {
  if (!p.controle) return "";
  const rel = path.relative(p.pasta, path.resolve(p.pasta, p.controle)).replace(/\\/g, "/");
  const quando = (ref) => Number(git(p.pasta, ["log", "-1", "--format=%ct", ref, "--", rel])) || 0;
  const oficial = () => git(p.pasta, ["show", `origin/main:${rel}`]);
  if (!rel.startsWith("..") && quando("origin/main") > quando("HEAD")) { const t = oficial(); if (t) return t; }
  try { return fs.readFileSync(path.resolve(p.pasta, p.controle), "utf8"); } catch { return rel.startsWith("..") ? "" : oficial(); }
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const arq = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "local", "projetos.json");
  const j = JSON.parse(fs.readFileSync(arq, "utf8").replace(/^\uFEFF/, ""));
  const lista = (Array.isArray(j) ? j : j.projetos || []).filter((p) => p.pasta && p.controle);
  const projetos = lista.map((p) => ({ nome: p.nome || p.apelido, itens: esperando(lerControle(p)) }));
  // --curto: uma linha só, para a notificação do celular (os sistemas cortam perto de 200 letras)
  console.log(process.argv.includes("--curto") ? "Esperando por você: " + (projetos.filter((p) => p.itens.length).map((p) => `${p.nome} ${p.itens.length}`).join(", ") || "nada") : montar(projetos));
}
