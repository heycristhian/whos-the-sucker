# Research: Início suave dos efeitos

## §1 De onde vem o estalo

- `nota` sobe o volume de 0,0001 ao valor da nota em 0,02 s (curva exponencial) e `deslize` em
  0,04 s. Em ondas ásperas (quadrada e dente de serra) e notas agudas, 0,02 s soa como um estalo.
- **Decisão:** 0,05 s para as notas dos efeitos que não precisam ser secos. Curto o bastante para não
  soar atrasado (o ouvido percebe atraso a partir de uns 0,1 s) e longo o bastante para tirar o estalo.

## §2 Notas curtas

- **Decisão:** entrada = menor entre o alvo e 40% da duração. O pop tem notas de 0,07 e 0,09 s: a
  entrada fica em 0,028 e 0,036 s e a nota ainda tem tempo de soar e cair.

## §3 O que fica seco

- Clique (é um estalo de propósito), BUM e as pancadas/baque da abertura (impacto), rufar do trouxa
  (percussão, feito de ruído, que não usa `nota`) e as músicas (batida e tique-taque marcam o tempo).

## §4 Validação

- Teste de `entradaDaNota` no Vitest.
- Navegador: registrar, para cada efeito, o tempo entre o começo da nota e o fim da subida (espião nas
  curvas de volume). Medir volume e pico com `volume.mjs --juntos` antes e depois.
