// Lista (e, com --apagar, libera) as pastas de trabalho de um projeto cujo trabalho já foi juntado.
//   node ferramentas/limpar_pastas.mjs <pasta do projeto>            só mostra
//   node ferramentas/limpar_pastas.mjs <pasta do projeto> --apagar   remove as pastas (git worktree remove)
// Só entra pasta dentro de .trabalho/ que esteja: sem nenhum arquivo solto, com o último commit já na
// origin/main e que tenha tido trabalho próprio. Pasta recém-criada da main (ainda sem commit) fica de fora:
// pode ser de uma sessão que acabou de começar. A branch nunca é apagada, e o git recusa pasta com mudança.
import { execFileSync } from "node:child_process";
import path from "node:path";
import { pathToFileURL } from "node:url";

const git = (cwd, args) => { try { return execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; } };

export function pastasParaLimpar(projeto) {
  const base = path.resolve(projeto, ".trabalho").replace(/\\/g, "/").toLowerCase() + "/";
  const lista = git(projeto, ["worktree", "list", "--porcelain"]);
  if (lista === null) throw new Error(`${projeto} não é um repositório git`);
  // Commits da linha principal da main: pasta parada num deles nunca teve commit próprio.
  const linhaDaMain = new Set((git(projeto, ["rev-list", "--first-parent", "origin/main"]) || "").split("\n"));
  return lista.split("\n").filter((l) => l.startsWith("worktree ")).map((l) => l.slice(9).trim())
    .filter((c) => c.replace(/\\/g, "/").toLowerCase().startsWith(base))
    .filter((c) => {
      const cabeca = git(c, ["rev-parse", "HEAD"]);
      return cabeca && git(c, ["status", "--porcelain"]) === "" && !linhaDaMain.has(cabeca)
        && git(c, ["merge-base", "--is-ancestor", cabeca, "origin/main"]) !== null;
    });
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const projeto = process.argv[2];
  if (!projeto) { console.log("Uso: node ferramentas/limpar_pastas.mjs <pasta do projeto> [--apagar]"); process.exit(1); }
  const pastas = pastasParaLimpar(projeto);
  const apagar = process.argv.includes("--apagar");
  let feitas = 0;
  for (const c of pastas) {
    if (!apagar) { console.log(c); continue; }
    const ok = git(projeto, ["worktree", "remove", c]) !== null; // sem --force: com mudança solta o git recusa
    if (ok) feitas++;
    console.log(`${ok ? "liberada" : "NÃO liberada (o git recusou)"}: ${c}`);
  }
  console.log(apagar ? `${feitas} de ${pastas.length} pasta(s) liberada(s). As branches continuam.` : `${pastas.length} pasta(s) já juntada(s) e limpa(s). Nada foi apagado: para liberar, repita com --apagar.`);
}
