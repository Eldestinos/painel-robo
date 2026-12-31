# PainelRobô — plano mestre (formato padrão)

> Proposta de 30/12/2026, escrita na máquina do Marcos a partir do `PLANO_MESTRE.md` do Nilo, **sem mudar
> nenhuma decisão dele**. É o mesmo conteúdo arrumado nas sete seções que o Mundi, o Alerta Posse, o Remembers e
> o Pista usam. O `PLANO_MESTRE.md` continua sendo o oficial até o Nilo decidir trocar. Tudo que aparece aqui
> como "achado de 30/12" é observação do uso no notebook do Marcos, não decisão.

## 1. Para que serve

O PainelRobô é um conjunto que roda no computador de quem trabalha com várias sessões do Claude Code em
vários projetos ao mesmo tempo. Ele mostra, num lugar só, o que espera a pessoa, o que está andando e o que
ficou pronto, e deixa uma fila de tarefas simples andar sozinha.

São três peças:

| Peça | O que faz |
|---|---|
| **Fila de tarefas** (`robo/`) | Dispara sessões do Claude Code, uma de cada vez, com travas de escopo, tempo e quantidade de arquivos. Tem tela própria (porta 8770). |
| **Painel** (`painel/`) | Acompanha vários projetos (porta 8766): esperando por você, alertas, trabalhando agora, pronto, fases do plano com percentual, plano do dia e o Chat_IA. |
| **Ganchos** (`ganchos/`) | Registram num arquivo local a atividade de todas as sessões, para o painel mostrar quem faz o quê; o empurrador faz a sessão seguir para o próximo item do plano. |

### O que o PainelRobô **não** é

- Não junta PR sozinho, não envia ao GitHub e não publica nada: a fila só faz commit local.
- Não guarda dado de cliente nem credencial no repositório.
- Não substitui a revisão de uma pessoa em decisão de negócio, jurídica ou de segurança.
- Não é um agente novo: quem executa é o próprio Claude Code.

## 2. Decisões tomadas

| Data | Decisão |
|---|---|
| base | A pessoa decide: nada sai do computador sem conferência. |
| base | Uma sessão de controle por projeto, a única que envia ao GitHub. |
| base | O painel só lê; as exceções são botões sobre o próprio PainelRobô (ganchos, gerente, "Já resolvi", layout). |
| base | Nada pessoal no repositório: configuração, projetos, fila, lições e registros ficam em `local/`, fora do git. |
| base | Cada pessoa usa a própria conta do Claude; custo e limites são de quem roda. |
| base | Repositório público, licença MIT, com verificador (gitleaks e termos proibidos) antes de cada commit e no CI. |
| 18/12/2026 | O gerente decide sozinho só o baixo risco (teste, documentação, plano, painel, conserto pequeno), no máximo 10 tarefas por dia por projeto, e só nos projetos em que o dono ligou. |
| 18/12/2026 | Dinheiro, servidor, dado real de cliente, senhas, banco de dados, segurança, LGPD e backup nunca são decididos sozinho. |
| 18/12/2026 | Economia de modelo: leve, padrão e forte num arquivo só (`local/modelos.json`); o forte só onde precisa. |
| 18/12/2026 | A tela nova (`/novo`) é a principal; a antiga fica em `/antigo`. |
| 18/12/2026 | Robô na VPS: vai fazer, na VPS atual do dono, com a assinatura Max, isolado e só pelo Tailscale. Nada no servidor antes do OK dele. |
| 18/12/2026 | Entregas de segurança passam por um segundo Claude, sem o contexto do primeiro, antes de juntar. |
| 18/12/2026 | Descartados por agora: Telegram, app de bandeja do Windows e app nativo de celular. |

## 3. Módulos (o que existe hoje)

| Módulo | O que faz | Estado |
|---|---|---|
| Fila de tarefas | Fila em Markdown com prioridade, escopo conferido duas vezes, tolerâncias por prioridade, limite de 3 esperando revisão, fim automático quando o commit chega à branch principal | Pronto |
| Lições do projeto | O robô propõe, a pessoa aprova na tela; até 40 linhas, fora do git | Pronto |
| Painel de vários projetos | Visão geral e uma página por projeto, claro e escuro, celular | Pronto |
| Fases do plano com percentual | Lê o plano de cada projeto (`### Fase N — título`, itens numerados, "**Feito.**") | Pronto; a conta do cartão por item está no PR de 30/12 |
| Ganchos de atividade | Sessões e subagentes, quem espera aprovação, alertas de pasta em dobro e de envio fora da sessão de controle | Pronto |
| Empurrador | Faz a sessão seguir para o próximo item do plano que não depende do dono | Pronto |
| Robô gerente | Rodada das 8h, ronda a cada 30 minutos sem IA quando nada mudou, plano do dia, perguntas em "Esperando por você" | Pronto (Fase 3) |
| Chat_IA | Conversar, agir com cartão de confirmação e avisar sozinho | Pronto (Fase 3) |
| Botão de tema | Automático, claro, escuro | Pronto (Fase 1) |
| Robô na nuvem (GitHub) | Pedido com etiqueta vira entrega aberta pelo robô | Pronto neste repositório (Fase 2) |
| Logo dos 4 estados | Pausado, ligado, trabalhando, precisa de você | Pronto (Fase 4) |
| Conferência de escopo no GitHub | Recusa entrega fora do combinado; tarefa "Nuvem: sim" vira pedido | Pronto (Fase 5); falta o dono tornar o check obrigatório |
| Tela nova | `/novo`, cartões móveis, atualização sem recarregar, abre em menos de 2 s | Pronto (Fase 6) |
| App instalável | Ícone e janela própria no computador, avisos com o app aberto | Computador pronto (Fase 8); celular depois da VPS |
| Painel confiável | Confere git, PRs, CI e atividade real; vigia de 9 defeitos a cada hora; andamento com barras e caminho crítico | Em andamento (Fase 9) |
| Guia de começo | `docs/COMECAR.md`, testado num Windows limpo em 17/12/2026 | Pronto |

## 4. O que falta, em ordem

Cada item tem dono e diz quando está pronto.

| # | O quê | Dono | Pronto quando |
|---|---|---|---|
| 1 | Decidir sobre as quatro melhorias de 30/12 (percentual por item, fila pausada ao ligar, saúde com reinício, testes por padrão de nome) | Nilo | o PR foi juntado, mudado ou recusado |
| 2 | Decidir se a fila volta pausada toda vez que é ligada. Hoje ela volta como estava; em 30/12 travou, foi religada e voltou ativa | Nilo | a regra escolhida está no README |
| 3 | Robô na VPS (Fase 7): olhada só de leitura, lista de conferência e instalação isolada | Nilo; nada no servidor sem o OK dele | o painel abre pelo Tailscale com o computador desligado e a lista de conferência deu "sim" em tudo |
| 4 | App no celular e avisos com o app fechado (Fase 8, itens 5 e 6) | Nilo, depois do item 3 | o dono instala no celular e recebe um aviso com o app fechado |
| 5 | Ronda do gerente, partes que não existem (Fase 9, item 7): tentar de novo a tarefa travada, empurrar sessão parada ou PR pronto, responder pergunta simples sem IA | Nilo | cada parte tem teste e aparece no painel |
| 6 | Tornar o check `escopo` obrigatório na proteção da `main` | Nilo (configuração do GitHub) | uma entrega fora do escopo não pode ser juntada |
| 7 | Revisão humana das entregas de segurança, antes do piloto | Nilo | as entregas de segurança têm revisor humano registrado |
| 8 | Alertas demais (achado de 30/12): com 130 pastas de trabalho num projeto, o painel mostrou 77 alertas quase iguais | Nilo decide; quem usa limpa as pastas | pasta já juntada e limpa não gera alerta, só entra em "N pastas para limpar" |
| 9 | Ler sempre da branch principal (achado de 30/12): um projeto apontado para uma cópia parada mostrou pendência já resolvida | Nilo | o painel avisa quando o `controle` ou o `plano` não vem da branch principal |
| 10 | Arquivo de controle gerado (achado de 30/12): o `CONTROLE.md` escrito à mão envelhece | cada projeto | o `CONTROLE.md` sai de uma fonte única do projeto, com conferência automática |

## 5. Depois (ideias, não pedidos)

- Robô na nuvem nos outros projetos, depois que o piloto der certo.
- Projeto de exemplo já organizado, para quem baixar ter um modelo.
- Andon: a mesma falha duas vezes na mesma área para a área e chama a pessoa.
- Custo visível: orçamento por tarefa e por dia, com avisos em 50%, 80% e 100%.
- Caminho crítico da fila: ciclos e dependências ausentes apontados.
- Revisor independente em todas as entregas, não só nas de segurança.
- Página de novidades, depois do piloto.
- Várias tarefas ao mesmo tempo quando áreas e escopos não se cruzam.
- Instalação em um comando, inicialização automática em Windows, Mac e Linux, documentação em inglês.

## 6. Riscos e cuidados

- **A fila faz o Claude executar comandos sozinho.** As travas são escopo, tempo, quantidade de arquivos e a pausa. Quem liga precisa saber disso (aviso no README).
- **O plano do projeto é também a lista de tarefas do robô.** Item aberto sem "depende de" pode ser pego pelo empurrador ou pelo gerente. Item que envolve dinheiro, senha, cliente ou servidor leva "depende de" no próprio texto.
- **Travamento silencioso.** Em 30/12 o painel e a fila ficaram o dia inteiro sem responder e ninguém soube. Sem verificação de saúde, o painel parado parece painel sem novidade.
- **Painel que confia no que foi escrito.** `CONTROLE.md` e plano desatualizados mostram pendência resolvida; por isso a Fase 9 confere git, PRs e CI.
- **Assinatura Max num servidor ligado 24 horas** é zona cinzenta nas regras da Anthropic (decisão consciente do dono). Se o token for recusado ou a cota acabar, o robô para e não tenta de novo sozinho.
- **VPS compartilhada.** O robô não toca em nada do que já roda lá: usuário próprio sem root, fora do grupo do Docker, com teto de memória e CPU.
- **Repositório público.** Um commit com dado pessoal fica público; o verificador barra antes do commit e no CI.

## 7. Regras que não mudam

1. A pessoa decide. Envio, PR e merge são de uma sessão de controle ou da própria pessoa.
2. O painel só lê os projetos: nunca checkout, merge, push, commit, reset, clean nem apagar arquivo.
3. Nada pessoal no repositório; tudo que é de cada um fica em `local/`.
4. Os ganchos nunca gravam conteúdo de arquivo, texto digitado, senha, token nem comando completo, e nunca travam a sessão.
5. Dinheiro, servidor, dado de cliente, senha, banco de dados, segurança, LGPD e backup nunca são decididos pelo robô.
6. Cada pessoa usa a própria conta do Claude.
7. Nada vai para o servidor sem o OK do dono.
