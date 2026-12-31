import { execFileSync } from "node:child_process";
import path from "node:path";
import os from "node:os";
import fs from "node:fs";
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { esperando, montar, lerControle } from './resumo_manha.mjs'

test('resumo da manhã: só os itens abertos de "Esperando por", pelo título', () => {
  const itens = esperando('## Esperando por você\n- [ ] **Cofre** — testar\n- [x] **Feito** — ok\n- [ ] sem negrito\n## Já decidido\n- [ ] não conta\n')
  assert.deepEqual(itens, ['Cofre', 'sem negrito'])
  assert.equal(montar([{ nome: 'Mundi', itens: ['a', 'b', 'c'] }, { nome: 'Pista', itens: [] }]), 'Bom dia. Esperando por você:\nMundi: 3 (a; b; e mais 1)')
  assert.match(montar([{ nome: 'Pista', itens: [] }]), /Nada esperando/)
})

test("controle: pasta atrasada lê a origin/main; pasta em dia lê o disco", () => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), "ctl-"));
  const git = (data, ...a) => execFileSync("git", ["-C", pasta, "-c", "user.name=t", "-c", "user.email=t@t", ...a], { stdio: "ignore", env: { ...process.env, GIT_COMMITTER_DATE: data } });
  const grava = (t) => fs.writeFileSync(path.join(pasta, "C.md"), t);
  git("2026-01-01T00:00:00Z", "init");
  grava("velho"); git("2026-01-01T00:00:00Z", "add", "C.md"); git("2026-01-01T00:00:00Z", "commit", "-m", "1");
  grava("oficial"); git("2026-01-02T00:00:00Z", "commit", "-am", "2");
  git("2026-01-02T00:00:00Z", "update-ref", "refs/remotes/origin/main", "HEAD");
  grava("local sem commit");
  const p = { pasta, controle: "C.md" };
  assert.equal(lerControle(p), "local sem commit");
  git("2026-01-02T00:00:00Z", "checkout", "-f", "HEAD~1");
  assert.equal(lerControle(p), "oficial");
  fs.rmSync(pasta, { recursive: true, force: true });
});
