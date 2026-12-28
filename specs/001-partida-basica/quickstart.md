# Quickstart: rodar e validar a partida básica

Os comandos abaixo passam a existir depois da implementação.

## Pré-requisitos

- Node.js 24 ou mais novo (`node --version`).
- No PowerShell, se aparecer "a execução de scripts foi desabilitada neste sistema", rode uma vez
  `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` e reabra o terminal. Sem mudar nada, também
  funciona usar `npm.cmd` no lugar de `npm` (ex.: `npm.cmd run dev`), ou o terminal Command Prompt
  ou Git Bash do VS Code.
- Se `npm install` falhar com erro de certificado (antivírus ou proxy inspecionando HTTPS), no
  PowerShell: `$env:NODE_OPTIONS="--use-system-ca"` e tente de novo.

## Comandos

| Comando | O que faz |
|---|---|
| `npm install` | instala as dependências (uma vez) |
| `npm run dev` | sobe o jogo em `http://localhost:3000`, com recarga automática |
| `npm test` | roda os testes automatizados |
| `npm run check` | confere os tipos do TypeScript e das telas |
| `npm run build` e `npm start` | compila e roda como em produção |

Mudar um arquivo do servidor reinicia o processo e **apaga as salas abertas**.

## Jogar sozinho no computador

Cada jogador precisa de um **perfil ou navegador diferente**, não de uma aba: desde a parte 2, o
jogo lembra o aparelho pelo navegador, então todas as abas do mesmo perfil são o mesmo jogador.

1. No Chrome, crie perfis extras (ícone do seu perfil, no alto à direita → "Adicionar"). Edge e
   Firefox também servem como jogadores extras. Uma janela anônima vale como mais um.
2. Abra `http://localhost:3000` num deles e crie a sala como "Só assistir" ou jogando.
3. Nos outros, entre pelo link da sala.

Para testar uma queda de sinal, feche a janela de um jogador e espere 15 segundos; para voltar,
abra o link de novo no mesmo perfil.

## Jogar com celulares no mesmo Wi-Fi

1. Rode `npm run dev`. O terminal mostra também o endereço da rede, como
   `http://192.168.0.15:3000`.
2. Na primeira vez, o Firewall do Windows pergunta sobre o Node.js: permita em **redes privadas**.
3. **Abra o jogo pelo endereço com o IP**, inclusive no computador, para o link da sala sair certo.

Se o celular não abrir: confira se está no mesmo Wi-Fi (não na rede de convidados) e se o Wi-Fi do
Windows está marcado como rede privada.

## Jogar com amigos fora de casa (opcional)

Use a versão compilada, não a de desenvolvimento:

```powershell
npm run build
npm start
# em outro terminal, com o cloudflared instalado:
cloudflared tunnel --url http://localhost:3000
```

Compartilhe o endereço `https://...trycloudflare.com` que aparecer. Qualquer pessoa com ele acessa o
jogo no seu computador enquanto o túnel estiver aberto; feche quando terminar.

## Roteiro de validação

Mensagens e campos em [contracts/mensagens.md](contracts/mensagens.md); regras em
[data-model.md](data-model.md).

| # | Faça | Esperado | Cobre |
|---|---|---|---|
| 1 | `npm test` e `npm run check` | tudo passa | SC-004 |
| 2 | Crie a sala e entre com 2 pelo código e 2 pelo link | 4 no lobby de todos | US2, SC-001 |
| 3 | Tente apelido repetido e com mais de 8 letras | mensagem clara | US2 |
| 4 | Jogue 3 rodadas | fases na ordem, telas juntas em até 1 s | US1, SC-003 |
| 5 | Numa rodada, deixe um sem chutar | boneco sua, fica vermelho durante o "Hora de votar"; ele ainda vota | US1 |
| 6 | Encerre uma votação com voto faltando | segue para a revelação | US1 |
| 7 | Confira os pontos de cada rodada | batem com o REGRAS.md | US3 |
| 8 | Termine a partida e jogue de novo | pódio sem placar antes; perguntas novas | US4 |
| 9 | Jogue como "Só assistir" numa TV | legível a 3 m, sem segredos | US5, SC-007 |
| 10 | Nas ferramentas do navegador (Rede → WS), leia as mensagens | nada antes da hora | SC-005 |
| 11 | Bloqueie a tela de um celular por 20 s e volte | continua no mesmo lugar | research §5 |
