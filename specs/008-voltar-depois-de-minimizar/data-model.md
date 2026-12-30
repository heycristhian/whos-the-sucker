# Data Model: Voltar depois de minimizar

## Jogador (servidor, muda só a transição no lobby)

| Situação | Lobby sem partida parada (novo) | Resto (como hoje) |
|---|---|---|
| conectado → caiu | ao perder a última conexão; **sem prazo** | 15 s de tolerância |
| caiu → conectado | ao voltar (`retomar`) | igual |
| caiu → (sai da lista) | só por "Sair" ou remoção | lobby: não existe mais por tempo |
| caiu → pendente | ao começar a partida, depois de 15 s sem voltar | igual ao da partida |

- **Regra de começar:** de 4 a 16 jogadores **conectados** (antes: conectados + caídos há menos de
  15 s).
- **Anfitrião:** no lobby sem partida parada, o anfitrião caído (jogador ou só assistindo) continua
  anfitrião.

## Sessão guardada (aparelho)

| Campo | Tipo | Regra |
|---|---|---|
| codigo | string | sala |
| token | string | lugar |
| saiu | boolean | `true` quando saiu, foi removido **ou o lugar deixou de valer** (novo) |
| apelido | string \| null | lembrado a cada foto |
| boneco | Boneco \| null | **novo**: lembrado a cada foto, para entrar de novo com o mesmo personagem |

- Esquecida quando a sala não existe mais ou o lugar foi assumido por outro aparelho.

## Som travado (aparelho)

- `som.travado: boolean`, reativo: som ligado e (áudio criado e estado diferente de "running", ou
  falta o toque de reviver depois de voltar de segundo plano).
- Vira `false` no primeiro toque que reviver o áudio, ou ao desligar o som.
