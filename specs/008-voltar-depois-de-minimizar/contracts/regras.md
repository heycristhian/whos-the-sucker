# Contrato: o que muda nas regras e nas respostas

Nenhuma mensagem nova entre servidor e aparelho. Muda o comportamento destes pedidos e da foto:

| Ponto | Hoje | Parte 8 |
|---|---|---|
| Queda no lobby sem partida parada | 15 s e sai da lista | fica "caiu" na lista até voltar |
| Anfitrião caído no lobby | perde o comando em 15 s | continua anfitrião |
| `comecar` / `podeComecar` | conta conectados + caídos | conta só conectados |
| Caído quando a partida começa | — | 15 s de tolerância, depois pendente e pausa |
| `retomar` → `semSala` no aparelho | esquece a sessão | marca saída e oferece "Voltar para a sala" |
| Tela inicial com sessão de saída | botão "Voltar para a sala como (apelido)" | confere a sala (`consultarSala`); texto com o código |
| `voltar` → `semSala` no aparelho | abre o formulário de entrar | entra de novo com o mesmo apelido e personagem |
| Som ao voltar de segundo plano | `resume()` sem toque; pode ficar mudo | primeiro toque suspende e retoma; aviso enquanto travado |
