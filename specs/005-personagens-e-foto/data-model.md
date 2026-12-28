# Data Model: Personagens e foto

Só o que muda em relação às partes 1 a 4. Tudo continua só na memória do servidor.

## Personagem (compartilhado, novo)

| Campo | Tipo | Regras |
|---|---|---|
| `id` | `Boneco` (texto) | único; minúsculas, sem espaço (ex.: `esponjoso`). `menino` e `menina` continuam com o mesmo id |
| `nome` | texto | nome que aparece na escolha; até 16 letras |

- `BONECOS`: lista ordenada dos ids. **No máximo 16** (FR-001). O primeiro é o marcado por padrão
  na entrada (`menina`, como hoje).
- `PERSONAGENS`: `Record<Boneco, { nome }>`.
- O tipo `Boneco` passa a ser a união dos ids aprovados. O servidor só aceita ids da lista
  (`lerBoneco`, como hoje).

## Jogador (servidor, campos novos)

| Campo | Tipo | Regras |
|---|---|---|
| `foto` | `Uint8Array \| null` | JPEG validado (ver "Foto válida"). `null` = sem foto |
| `versaoFoto` | número | começa em 0; soma 1 a cada troca ou remoção. Vai na foto do estado |

- **Some** (`foto = null`): ao ficar `fora` com `motivoFora` = `saiu` ou `removido`; ao sair da lista
  (`#tirarDaLista`); com a sala apagada.
- **Fica**: queda (`caiu`, `pendente`), `dispensado`, troca de token no pedido de volta aprovado.

## Espectador (servidor, campos novos)

| Campo | Tipo | Regras |
|---|---|---|
| `foto` | `Uint8Array \| null` | só para espectador atrasado (tem apelido). Passa para o `Jogador` quando ele entra no próximo lobby |

## Foto válida (servidor)

Função pura `lerFoto(valor: unknown): Uint8Array | null` em `servidor/fotos.ts`:

1. É `Buffer`/`Uint8Array`/`ArrayBuffer` com 1 byte a 64 KB (`MAX_FOTO_BYTES = 65_536`).
2. Começa com `FF D8 FF` (JPEG).
3. Tem um cabeçalho de quadro SOF (`FFC0`, `FFC1` ou `FFC2`) com largura = altura, entre 16 e 256.

Qualquer falha → `null` → resposta `fotoInvalida`.

## Constantes novas (compartilhado)

| Nome | Valor | Uso |
|---|---|---|
| `LADO_FOTO` | 256 | lado da foto preparada no aparelho e máximo aceito |
| `MAX_FOTO_BYTES` | 65 536 | maior foto aceita |
| `MAX_PERSONAGENS` | 16 | teto da lista `BONECOS` |

## O que cada aparelho vê (mudanças na foto do estado)

- `JogadorVisivel.foto: number | null`: a versão da foto (`versaoFoto`) se houver foto, senão
  `null`. O aparelho só mostra a imagem que recebeu com essa mesma versão.
- `InfoSala.ausentes[].foto: Uint8Array | null`: a imagem dos ausentes, para o pedido de volta
  mostrar o rosto (quem consulta já tem o código da sala, que dá acesso às mesmas fotos ao entrar).

## Estado no cliente (novo)

`fotos.svelte.ts`: `Map<id, { versao, url }>` da sala atual.

| Evento | Efeito |
|---|---|
| `fotoJogador { id, versao, imagem }` | cria a URL da imagem, revoga a anterior daquele id |
| `fotoJogador { id, versao, imagem: null }` | revoga e apaga o id |
| sala diferente, `salaEncerrada`, `removido`, sair | revoga todas e esvazia |

## Transições da foto

```text
sem foto ──definirFoto(imagem)──▶ com foto (versão n)
com foto ──definirFoto(imagem)──▶ com foto (versão n+1)
com foto ──definirFoto(null)────▶ sem foto (versão n+1)
com foto ──saiu / removido / fim da sala──▶ (apagada)
```

`definirFoto` só vale no lobby (jogador) ou para o espectador atrasado.
