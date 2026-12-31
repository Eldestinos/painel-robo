// Roda o teste de cada projeto que tem "teste" no local/projetos.json (o comando, ex.: "npm test") e grava o
// resultado em local/painel/testes.jsonl; o vigia do painel avisa só se algo quebrou ou se passou de 8 dias.
//   node ferramentas/teste_semanal.mjs            roda todos
//   node ferramentas/teste_semanal.mjs <apelido>  roda um
// Roda na pasta do projeto como ela está (branch e arquivos do momento): o registro guarda a branch e o commit.
// shortcut: não cria pasta limpa da main (as dependências só existem na pasta principal); trocar quando houver instalação por pasta.
import { execSync, execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const j = JSON.parse(fs.readFileSync(path.join(raiz, "local", "projetos.json"), "utf8").replace(/^\uFEFF/, ""));
const so = process.argv[2];
const git = (cwd, a) => { try { return execFileSync("git", ["-C", cwd, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return ""; } };
const saida = path.join(process.env.PAINEL_VIGIA || path.join(raiz, "local", "painel"), "testes.jsonl");
fs.mkdirSync(path.dirname(saida), { recursive: true });
for (const p of (Array.isArray(j) ? j : j.projetos || []).filter((x) => x.teste && x.pasta && (!so || x.apelido === so))) {
  const t0 = Date.now(); let ok = true, fim = "";
  try { execSync(p.teste, { cwd: p.pasta, stdio: "pipe", timeout: 20 * 60_000, windowsHide: true }); }
  catch (e) { ok = false; fim = String(e.stdout || "").split(/\r?\n/).filter(Boolean).slice(-3).join(" | ").slice(0, 300); }
  const linha = { quando: new Date().toISOString(), projeto: p.apelido, ok, minutos: Math.round((Date.now() - t0) / 6000) / 10, branch: git(p.pasta, ["branch", "--show-current"]), commit: git(p.pasta, ["rev-parse", "--short", "HEAD"]), ...(ok ? {} : { fim }) };
  fs.appendFileSync(saida, JSON.stringify(linha) + "\n");
  console.log(`${p.apelido}: ${ok ? "passou" : "FALHOU"} em ${linha.minutos} min (${linha.branch} ${linha.commit})`);
}
