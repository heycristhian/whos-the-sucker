// Perguntas do teste beta (protótipo). NÃO é o banco final.
// ok: true  = a resposta apareceu em busca na internet.
// sem "ok"  = escrita de memória, falta conferir.
window.PERGUNTAS = [
  // Corpo e natureza
  { texto: "Quantos litros de sangue tem o corpo de um adulto?", unidade: "litros", certa: 5, ok: true },
  { texto: "Quantos ossos tem o corpo de um adulto?", unidade: "ossos", certa: 206, ok: true },
  { texto: "Quantos ossos tem uma mão humana?", unidade: "ossos", certa: 27, ok: true },
  { texto: "Quantos ossos tem um pé humano?", unidade: "ossos", certa: 26, ok: true },
  { texto: "Quantos dentes de leite tem uma criança?", unidade: "dentes", certa: 20, ok: true },
  { texto: "Quantos cromossomos tem uma célula comum do corpo humano?", unidade: "cromossomos", certa: 46 },
  { texto: "Quantos corações tem um polvo?", unidade: "corações", certa: 3, ok: true },

  // Lugares e construções
  { texto: "Quantos metros tem a Torre Eiffel, contando as antenas?", unidade: "metros", certa: 330, ok: true },
  { texto: "Quantos metros de altura tem o Monte Everest?", unidade: "metros", certa: 8849, ok: true },
  { texto: "Quantos metros tem o Burj Khalifa, em Dubai?", unidade: "metros", certa: 828, ok: true },
  { texto: "Quantos metros tem a estátua do Cristo Redentor, sem o pedestal?", unidade: "metros", certa: 30, ok: true },
  { texto: "Quantos metros de altitude tem o Pico da Neblina?", unidade: "metros", certa: 2995, ok: true },
  { texto: "Quantos quilômetros tem a Ponte Rio–Niterói?", unidade: "km", certa: 13, ok: true },

  // Ciência e espaço
  { texto: "Quantos elementos tem a tabela periódica?", unidade: "elementos", certa: 118 },
  { texto: "Qual é o número atômico do ouro?", unidade: "(número atômico)", certa: 79 },
  { texto: "A quantos graus Celsius o ouro derrete?", unidade: "°C", certa: 1064 },
  { texto: "Qual a velocidade da luz no vácuo, em quilômetros por segundo?", unidade: "km/s", certa: 299792 },
  { texto: "Quantos dias Mercúrio leva para dar uma volta no Sol?", unidade: "dias", certa: 88 },
  { texto: "Quantos quilômetros tem o diâmetro da Terra na linha do Equador?", unidade: "km", certa: 12756 },
  { texto: "Qual a distância média da Terra até a Lua, em quilômetros?", unidade: "km", certa: 384400 },
  { texto: "Quantas constelações são reconhecidas oficialmente?", unidade: "constelações", certa: 88, ok: true },

  // Esportes
  { texto: "Quantos metros tem uma maratona?", unidade: "metros", certa: 42195, ok: true },
  { texto: "Quantos metros de largura tem um gol de futebol?", unidade: "metros", certa: 7.32, ok: true },
  { texto: "A quantos metros de altura fica o aro de uma cesta de basquete?", unidade: "metros", certa: 3.05, ok: true },
  { texto: "Qual a altura, em metros, da rede no vôlei masculino?", unidade: "metros", certa: 2.43 },
  { texto: "A quantos metros do gol fica a marca do pênalti?", unidade: "metros", certa: 11 },
  { texto: "Quantos anos Pelé tinha quando ganhou a Copa de 1958?", unidade: "anos", certa: 17 },
  { texto: "Em que ano o Brasil ganhou sua primeira Copa do Mundo?", ano: true, certa: 1958 },
  { texto: "Em que ano aconteceu a primeira Copa do Mundo?", ano: true, certa: 1930 },
  { texto: "Em que ano foram os primeiros Jogos Olímpicos da era moderna?", ano: true, certa: 1896 },

  // História
  { texto: "Em que ano o ser humano pisou na Lua pela primeira vez?", ano: true, certa: 1969, ok: true },
  { texto: "Em que ano caiu o Muro de Berlim?", ano: true, certa: 1989, ok: true },
  { texto: "Em que ano Cabral chegou ao Brasil?", ano: true, certa: 1500, ok: true },
  { texto: "Em que ano o Brasil declarou a Independência?", ano: true, certa: 1822, ok: true },
  { texto: "Em que ano foi assinada a Lei Áurea?", ano: true, certa: 1888, ok: true },
  { texto: "Em que ano foi proclamada a República no Brasil?", ano: true, certa: 1889, ok: true },
  { texto: "Em que ano Brasília foi inaugurada?", ano: true, certa: 1960 },
  { texto: "Em que ano o Titanic afundou?", ano: true, certa: 1912, ok: true },
  { texto: "Em que ano começou a Primeira Guerra Mundial?", ano: true, certa: 1914, ok: true },
  { texto: "Em que ano terminou a Segunda Guerra Mundial?", ano: true, certa: 1945, ok: true },
  { texto: "Em que ano começou a Revolução Francesa?", ano: true, certa: 1789 },
  { texto: "Em que ano Colombo chegou à América?", ano: true, certa: 1492 },
  { texto: "Quantos anos durou a Guerra dos Cem Anos?", unidade: "anos", certa: 116 },

  // Cultura e política
  { texto: "Quantas teclas tem um piano comum?", unidade: "teclas", certa: 88 },
  { texto: "Quantas letras tem o alfabeto grego?", unidade: "letras", certa: 24 },
  { texto: "Quantas sinfonias Beethoven completou?", unidade: "sinfonias", certa: 9 },
  { texto: "Quantos livros tem a Bíblia católica?", unidade: "livros", certa: 73 },
  { texto: "Quantos senadores tem o Brasil?", unidade: "senadores", certa: 81, ok: true },
  { texto: "Quantos ministros tem o Supremo Tribunal Federal?", unidade: "ministros", certa: 11, ok: true },
  { texto: "Quantos países são membros da ONU?", unidade: "países", certa: 193 },
];

// Duelo da bomba: só respostas inteiras, sem anos.
window.PERGUNTAS_DUELO = [
  ["Quantos dentes tem um adulto, contando os sisos?", 32],
  ["Quantas cartas tem um baralho, sem os curingas?", 52],
  ["Quantos minutos tem um dia?", 1440],
  ["Quantas casas tem um tabuleiro de xadrez?", 64],
  ["Quantos estados tem o Brasil, sem contar o Distrito Federal?", 26],
  ["Quantos jogadores de um time de vôlei ficam em quadra?", 6],
  ["Quantas peças tem um dominó comum?", 28],
  ["Quantos segundos tem uma hora?", 3600],
  ["Quanto somam, em graus, os ângulos de um triângulo?", 180],
  ["Quantas cordas tem um violão comum?", 6],
  ["Quantos anéis tem o símbolo olímpico?", 5],
  ["Quantos meses do ano têm 31 dias?", 7],
  ["Quantas letras tem o nosso alfabeto?", 26],
  ["Quantas horas tem uma semana?", 168],
  ["Quantos dias tem um ano bissexto?", 366],
  ["Quantos signos tem o zodíaco?", 12],
  ["Quantos lados tem um hexágono?", 6],
  ["Quantas patas tem uma aranha?", 8],
  ["Quantos jogadores de um time de futebol ficam em campo?", 11],
  ["Quantos jogadores de um time de basquete ficam em quadra?", 5],
  ["Quantas cores tem o arco-íris?", 7],
  ["Quantas faces tem um cubo?", 6],
  ["Quantas notas musicais existem, de dó a si?", 7],
  ["Quantos segundos tem um minuto e meio?", 90],
  ["Quantas semanas inteiras tem um ano?", 52],
];
