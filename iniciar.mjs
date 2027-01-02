// Liga o painel e o robô juntos (Windows, Mac e Linux): node iniciar.mjs
// Portas: PAINEL_PORTA (padrão 8766) e ROBO_PORTA (padrão: "porta" do local/robo/config.json, senão 8770).
// Cada um sai sozinho se a porta já estiver ocupada (já está ligado). Ctrl+C desliga os dois.
// Saúde: de minuto em minuto pergunta a cada um se responde; quem ficar 3 vezes seguidas sem responder é
// desligado e ligado de novo (a fila volta pausada: ver robo_app.mjs). Sem isso, um travamento passava o dia calado.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.dirname(fileURLToPath(import.meta.url));
const INTERVALO = Number(process.env.SAUDE_INTERVALO_MS) || 60_000, ESPERA = Number(process.env.SAUDE_ESPERA_MS) || 20_000, FALHAS = 3;
let parando = false;

function ligar(p) {
  p.url = null; p.falhas = 0;
  p.f = spawn(process.execPath, [p.arq], { cwd: raiz, stdio: ["ignore", "pipe", "pipe"], env: process.env });
  const eco = (s) => String(s).split(/\r?\n/).filter(Boolean).forEach((l) => {
    console.log(`[${p.nome}] ${l}`);
    p.url ||= /http:\/\/127\.0\.0\.1:\d+/.exec(l)?.[0]; // o endereço é o que o próprio programa anuncia ao ligar
  });
  p.f.stdout.on("data", eco); p.f.stderr.on("data", eco);
  p.f.on("exit", (c) => console.log(`[${p.nome}] saiu (código ${c})`));
}

const programas = [
  { nome: "painel", arq: process.env.SAUDE_TESTE_ARQ || path.join(raiz, "painel", "painel-servidor.mjs") },
  ...(process.env.SAUDE_TESTE_ARQ ? [] : [{ nome: "robô", arq: path.join(raiz, "robo", "robo_app.mjs") }]),
];
programas.forEach(ligar);

let ultimaRonda = Date.now();
setInterval(async () => {
  // Computador dormiu: falha de antes ou de durante o sono não conta (religava o painel ao acordar).
  const dormiu = Date.now() - ultimaRonda > INTERVALO * 2;
  ultimaRonda = Date.now();
  for (const p of programas) {
    if (dormiu) p.falhas = 0;
    if (!p.url || p.f.exitCode !== null) continue; // não anunciou endereço (porta ocupada: já estava ligado) ou já saiu
    // Qualquer resposta serve, até 404: o que se mede é se o programa ainda atende.
    const antes = Date.now();
    const vivo = await fetch(p.url + "/favicon.ico", { signal: AbortSignal.timeout(ESPERA) }).then(() => true, () => false);
    if (!vivo && Date.now() - antes > ESPERA * 2) continue; // o limite estourou muito depois: o computador parou no meio
    p.falhas = vivo ? 0 : p.falhas + 1;
    if (p.falhas < FALHAS || parando) continue;
    console.log(`[${p.nome}] ${FALHAS} vezes sem responder em ${p.url}: desligando e ligando de novo (${new Date().toLocaleString("pt-BR")})`);
    // O vigia do painel lê este registro e avisa na tela (painel/vigia.mjs, caso 11).
    try { fs.mkdirSync(path.join(raiz, "local"), { recursive: true }); fs.appendFileSync(path.join(raiz, "local", "saude.jsonl"), JSON.stringify({ quando: new Date().toISOString(), nome: p.nome }) + "\n"); } catch { /* sem registro, religa do mesmo jeito */ }
    p.f.kill("SIGKILL"); ligar(p);
  }
}, INTERVALO);

const parar = () => { parando = true; for (const p of programas) p.f.kill(); process.exit(0); };
process.on("SIGINT", parar); process.on("SIGTERM", parar);
