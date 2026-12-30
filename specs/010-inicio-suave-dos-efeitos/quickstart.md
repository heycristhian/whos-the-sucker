# Quickstart: validar a Parte 10

1. `npm test` (inclui `entradaDaNota`).
2. `node navegador/entrada.mjs http://localhost:3000` (scratchpad): toca cada efeito e mostra a
   entrada das notas. Esperado: suaves em 0,05 s (ou 40% da nota curta); clique, BUM e pancadas em
   0,02 s; música do chute e do duelo em 0,02 s.
3. `node navegador/volume.mjs http://localhost:3000 saida.json --juntos`: RMS de cada efeito a menos
   de 10% do de antes; pico abaixo do máximo.
4. Playtest do dono (SC-003).
