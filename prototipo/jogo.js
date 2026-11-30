// Protótipo descartável do fluxo completo, com jogadores e respostas fictícios.
(function () {
  const $ = (id) => document.getElementById(id);
  const DURACAO = 30;

  const { PERGUNTAS, PERGUNTAS_DUELO } = window; // vêm de perguntas.js
  const FICTICIOS = [
    ["Ana", "menina"], ["Bruno", "menino"], ["Carla", "menina"], ["Duda", "menina"],
    ["Edu", "menino"], ["Fê", "menina"], ["Gabi", "menina"],
  ];

  const CABELO = {
    menina: {
      atras: '<path class="cabelo" d="M8 34C6 12 18 4 32 4s26 8 24 30c-1 10 3 18 3 22-7 3-13 1-16-3H21c-3 4-9 6-16 3 0-4 4-12 3-22z"/>',
      frente: '<path class="cabelo" d="M11 28C12 14 21 9 32 9s20 5 21 19c-9-1-16-5-20-11-4 6-12 11-22 11z"/>' +
        '<path class="laco" d="M46 11l-10-6v13zM46 11l10-6v13z"/><circle class="laco" cx="46" cy="11" r="3.5"/>',
    },
    menino: {
      atras: "",
      frente: '<path class="cabelo" d="M10 29C8 14 18 6 29 8c2-4 8-6 12-3-2 1-3 2-3 4 11 2 18 9 16 20-5-2-8-6-9-10-8 5-23 7-30 3-2 2-4 5-5 7z"/>',
    },
  };
  const boneco = (tipo) =>
    `<svg class="figura" viewBox="0 0 64 64" aria-hidden="true">${CABELO[tipo].atras}` +
    `<circle class="rosto" cx="32" cy="32" r="22"/>${CABELO[tipo].frente}` +
    '<ellipse class="olho" cx="24" cy="32" rx="3" ry="4"/><ellipse class="olho" cx="40" cy="32" rx="3" ry="4"/>' +
    (tipo === "menina" ? '<path class="cilios" d="M18 28l4 2M46 28l-4 2"/>' : "") +
    '<path class="boca-seria" d="M25 44h14"/><path class="boca-feliz" d="M23 40h18c0 12-18 12-18 0z"/>' +
    '<circle class="boca-susto" cx="32" cy="44" r="5"/>' +
    '<path class="suor" d="M55 22c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z"/></svg>';

  // Apelido é digitado pela pessoa: escapar antes de montar HTML.
  const seguro = (t) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const numero = (n) => n.toLocaleString("pt-BR");
  const sorteio = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const embaralhar = (lista) => lista.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);

  let jogadores = [], rodada = 0;
  let totalRodadas = 5, partida = [], monte = [];
  let anfitriao = false, espectador = false, criterio = "diferenca";
  // Quem só assiste não está na lista de jogadores, então o id não é a posição.
  const quem = (id) => jogadores.find((j) => j.id === id);
  // Anos não levam ponto de milhar (1969, e não 1.969).
  const valor = (v) => (partida[rodada].ano ? String(v) : numero(v));
  let chutes, votos, trouxas, restante;

  // Quem saiu fica guardado, para voltar com os mesmos pontos.
  let ausentes = [], telaAtual = "entrar", aoSair = null, respostasEncerradas = false;
  let pausado = false;
  const pendentes = new Set();

  function agendar(t) {
    t.inicio = Date.now();
    t.id = setTimeout(() => { pendentes.delete(t); t.fn(); }, t.falta);
  }
  const depois = (ms, fn) => {
    const t = { fn, falta: ms };
    pendentes.add(t);
    if (!pausado) agendar(t);
  };
  const limparRelogios = () => { pendentes.forEach((t) => clearTimeout(t.id)); pendentes.clear(); };
  const avisarPausa = () => document.dispatchEvent(new CustomEvent("pausa", { detail: pausado }));

  function pausar() {
    if (pausado) return;
    pausado = true;
    pendentes.forEach((t) => {
      clearTimeout(t.id);
      t.falta = Math.max(0, t.falta - (Date.now() - t.inicio));
    });
    avisarPausa();
  }
  function retomar() {
    if (!pausado) return;
    pausado = false;
    pendentes.forEach(agendar);
    avisarPausa();
  }

  /* ---------- Cenas em tela cheia ---------- */
  const fecharCena = () => { $("cena").hidden = true; };

  function cena(classe, html, duracao, podePular) {
    $("cena").className = classe;
    $("cena").innerHTML = html;
    $("cena").hidden = false;
    $("cena").onclick = podePular ? fecharCena : null;
    depois(duracao, fecharCena);
  }

  const efeito = (nome) => document.dispatchEvent(new CustomEvent("efeito", { detail: nome }));

  function cenaEmpate(lugar, grupo) {
    const lutadores = grupo.map((j, i) =>
      `<div class="lutador ${i % 2 ? "direita" : "esquerda"}">${boneco(j.tipo)}<span class="nome">${nomeDe(j)}</span></div>`);
    cena("empate",
      '<p class="titulo-empate">EMPATE!</p>' +
      `<p class="valendo">Valendo o ${lugar}º lugar</p>` +
      `<div class="arena">${lutadores.join('<span class="versus">VS</span>')}</div>` +
      '<p class="bomba-caindo">💣</p><p class="chamada">DUELO DA BOMBA</p><small>toque para pular</small>',
      5500, true);
    efeito("empate");
  }

  function cenaExplosao(perdeu) {
    const estilhacos = Array.from({ length: 16 }, (_, i) =>
      `<i style="--angulo:${i * 22.5}deg;--longe:${130 + (i % 3) * 50}px"></i>`).join("");
    cena("explosao",
      `<div class="clarao"></div><div class="miolo"><div class="onda"></div><div class="estilhacos">${estilhacos}</div>` +
      `<p class="bum">BUM!</p><div class="chamuscado">${boneco(perdeu.tipo)}<span class="nome">${nomeDe(perdeu)}</span></div></div>`,
      3500, false);
  }

  // É o momento que mais se repete na partida: por isso pode ser pulada.
  function cenaTrouxa(ids) {
    const chapeu = '<svg class="chapeu" viewBox="0 0 60 64" aria-hidden="true"><path d="M30 3L54 60H6z"/><text x="30" y="48">T</text></svg>';
    cena("trouxa",
      `<div class="holofote"></div><p class="suspense">${ids.length > 1 ? "Os trouxas são..." : "O trouxa é..."}</p><div class="arena">` +
      ids.map((id) => `<div class="coroado">${chapeu}${boneco(quem(id).tipo)}<span class="nome">${nomeDe(quem(id))}</span></div>`).join("") +
      "</div>",
      4500, true);
    efeito("tambores");
  }

  function mostrar(nome) {
    limparRelogios();
    retomar();
    fecharCena();
    $("modal").hidden = true;
    telaAtual = nome;
    aoSair = null;
    $("sair").hidden = ["entrar", "criar"].includes(nome);
    $("simular-saida").hidden = ["entrar", "criar", "premios"].includes(nome);
    document.querySelectorAll(".tela").forEach((t) => { t.hidden = t.id !== `tela-${nome}`; });
    document.body.classList.remove("tenso", "fim", "acompanhando");
    $("rodada").hidden = ["entrar", "criar", "lobby", "duelo", "premios"].includes(nome);
    $("rodada").textContent = `Rodada ${rodada + 1}/${partida.length}`;
    window.scrollTo(0, 0);
  }

  const musica = (segundos, todos = false) =>
    document.dispatchEvent(new CustomEvent("rodada", { detail: { restante: segundos, todos } }));

  /* ---------- Entrada e lobby ---------- */
  document.querySelectorAll("[data-boneco]").forEach((el) => { el.innerHTML = boneco(el.dataset.boneco); });

  $("form-entrar").addEventListener("submit", (e) => {
    e.preventDefault();
    const codigo = $("codigo").value.trim().toUpperCase();
    const nome = $("apelido").value.trim();
    if (codigo.length !== 4 || !nome) {
      $("erro-entrar").textContent = "Preencha o código de 4 letras e o seu apelido.";
      return;
    }
    if (FICTICIOS.some(([n]) => n.toLowerCase() === nome.toLowerCase())) {
      $("erro-entrar").textContent = "Já tem alguém na sala com esse apelido.";
      return;
    }
    $("erro-entrar").textContent = "";
    const tipo = document.querySelector("[name=boneco]:checked").value;
    jogadores = montarJogadores([nome, tipo]);
    definirModo(false, false);
    criterio = "diferenca";
    abrirLobby(codigo);
  });

  // id 0 é "você"; quem só assiste fica de fora, e os fictícios começam no 1.
  function montarJogadores(eu) {
    const lista = FICTICIOS.map(([n, t], i) => ({ id: i + 1, nome: seguro(n), tipo: t }));
    return eu ? [{ id: 0, nome: seguro(eu[0]), tipo: eu[1] }, ...lista] : lista;
  }

  function definirModo(ehAnfitriao, soAssiste) {
    anfitriao = ehAnfitriao;
    espectador = soAssiste;
    document.body.classList.toggle("anfitriao", anfitriao);
    document.documentElement.classList.toggle("espectador", espectador);
  }

  const marcado = (nome) => document.querySelector(`[name="${nome}"]:checked`).value;

  $("abrir-criar").addEventListener("click", () => mostrar("criar"));
  $("voltar").addEventListener("click", () => mostrar("entrar"));
  $("form-criar").addEventListener("change", () => {
    $("dados-anfitriao").hidden = marcado("participacao") === "assistir";
  });

  $("form-criar").addEventListener("submit", (e) => {
    e.preventDefault();
    const assiste = marcado("participacao") === "assistir";
    const nome = $("apelido-criar").value.trim();
    if (!assiste && !nome) {
      $("erro-criar").textContent = "Escreva o seu apelido para jogar.";
      return;
    }
    if (!assiste && FICTICIOS.some(([n]) => n.toLowerCase() === nome.toLowerCase())) {
      $("erro-criar").textContent = "Já tem alguém na sala com esse apelido.";
      return;
    }
    $("erro-criar").textContent = "";
    totalRodadas = Number(marcado("rodadas"));
    criterio = marcado("criterio");
    jogadores = montarJogadores(assiste ? null : [nome, marcado("boneco-criar")]);
    definirModo(true, assiste);
    const letras = [..."ABCDEFGHJKLMNPQRSTUVWXYZ"];
    abrirLobby(Array.from({ length: 4 }, () => sorteio(letras)).join(""));
  });

  function abrirLobby(codigo) {
    mostrar("lobby");
    $("lobby-codigo").textContent = codigo;
    $("copiar").textContent = "Copiar link";
    $("link-sala").hidden = true;
    $("lobby-lista").innerHTML = "";
    $("comecar").disabled = true;
    // Quem criou a sala já escolheu as rodadas; o seletor só serve à simulação.
    $("opcoes-rodadas").hidden = anfitriao;
    $("resumo-sala").hidden = !anfitriao;
    $("resumo-sala").textContent = `Conhecimentos gerais · ${totalRodadas} rodadas · ` +
      `${criterio === "proporcao" ? "Proporção" : "Diferença"} · Anfitrião ${espectador ? "assistindo" : "jogando"}`;
    $("lobby-contagem").textContent = "";
    jogadores.forEach((j, i) => depois(i * 500, () => adicionarNoLobby(j)));
    aoSair = (j) => {
      $("lobby-lista").querySelector(`[data-id="${j.id}"]`)?.remove();
      contarLobby();
    };
  }

  function contarLobby() {
    const total = $("lobby-lista").children.length;
    $("lobby-contagem").textContent = `${total} de 16 jogadores (mínimo 4)`;
    $("comecar").disabled = total < 4;
  }

  function adicionarNoLobby(j) {
    if (!quem(j.id)) return;
    $("lobby-lista").insertAdjacentHTML("beforeend",
      `<li data-id="${j.id}">${boneco(j.tipo)}<span class="nome">${j.nome}</span></li>`);
    contarLobby();
  }

  // O link leva o código da sala, para quem recebe digitar só o apelido.
  function linkDaSala() {
    const url = new URL(location.href);
    url.search = `?sala=${$("lobby-codigo").textContent}`;
    url.hash = "";
    return url.href;
  }

  $("copiar").addEventListener("click", async () => {
    const link = linkDaSala();
    try {
      await navigator.clipboard.writeText(link);
      $("copiar").textContent = "Link copiado!";
    } catch {
      $("copiar").textContent = "Copie o link abaixo";
    }
    $("link-sala").textContent = link;
    $("link-sala").hidden = false;
  });

  // Quem abre pelo link já cai na sala: só falta apelido e boneco.
  const convite = (new URLSearchParams(location.search).get("sala") ?? "").toUpperCase();
  if (/^[A-Z]{4}$/.test(convite)) {
    $("codigo").value = convite;
    $("codigo").hidden = true;
    document.querySelector('label[for="codigo"]').hidden = true;
    $("convite").textContent = `Você foi convidado para a sala ${convite}!`;
    $("convite").hidden = false;
    $("abrir-criar").hidden = true;
    $("testar-duelo").hidden = true;
  }
  $("comecar").addEventListener("click", () => {
    modoTeste = false;
    ausentes = [];
    jogadores.forEach((j) => Object.assign(j, { pontos: 0, desempate: 0, vezesTrouxa: 0, acertosVoto: 0 }));
    rodada = 0;
    if (monte.length < totalRodadas) monte = embaralhar(PERGUNTAS);
    partida = monte.splice(0, totalRodadas);
    abrirPergunta();
  });

  $("opcoes-rodadas").addEventListener("click", (e) => {
    const botao = e.target.closest("button");
    if (!botao) return;
    totalRodadas = Number(botao.textContent);
    $("opcoes-rodadas").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === botao));
  });

  /* ---------- Responder ---------- */
  // Chutes dos fictícios, sorteados a cada pergunta: alguns na mosca, alguns absurdos.
  function sortearChutes(p) {
    const casas = Number.isInteger(p.certa) ? 0 : 2;
    return FICTICIOS.map(() => {
      const sorte = Math.random();
      if (sorte < 0.08) return p.certa;
      const absurdo = sorte > 0.88;
      if (p.ano) return Math.min(2026, Math.round(p.certa + (Math.random() * 2 - 1) * (absurdo ? 120 : 25)));
      const fator = absurdo ? 2 + Math.random() * 3 : 1 + Math.random() * 0.7;
      const chute = Math.random() < 0.5 ? p.certa * fator : p.certa / fator;
      // Em números grandes, gente chuta redondo (380000, e não 379412).
      const redondo = p.certa >= 1000 ? Number(chute.toPrecision(2)) : chute;
      return Number(Math.max(casas ? 0.01 : 1, redondo).toFixed(casas));
    });
  }

  function abrirPergunta() {
    const p = partida[rodada];
    mostrar("responder");
    chutes = new Map();
    restante = DURACAO;
    respostasEncerradas = false;
    document.querySelectorAll("[data-pergunta]").forEach((el) => { el.textContent = p.texto; });
    $("rotulo-palpite").textContent = p.ano ? "Chuta aí o ano!" : `Chuta aí, em ${p.unidade}!`;
    $("form-palpite").reset();
    $("form-palpite").hidden = espectador;
    $("enviado").hidden = !espectador;
    $("enviado").textContent = "Respondam no celular!";
    $("erro-palpite").textContent = "";

    $("mesa").querySelectorAll(".lugar").forEach((el) => el.remove());
    jogadores.forEach((j, i) => {
      const angulo = Math.PI / 2 + (i * 2 * Math.PI) / jogadores.length;
      $("mesa").insertAdjacentHTML("beforeend",
        `<div class="lugar" data-id="${j.id}" style="left:${50 + 39 * Math.cos(angulo)}%;top:${50 + 40 * Math.sin(angulo)}%">` +
        `${boneco(j.tipo)}<span class="nome">${nomeDe(j)}</span></div>`);
    });

    const palpites = sortearChutes(p);
    // Cada fictício responde num segundo diferente.
    const horarios = new Map(jogadores.filter((j) => j.id !== 0).map((j) => [j.id, 3 + Math.floor(Math.random() * 15)]));
    const atualizar = () => {
      $("tempo").textContent = restante;
      document.body.style.setProperty("--restante", restante / DURACAO);
      document.body.classList.toggle("tenso", restante <= 10 && restante > 0);
      document.body.classList.toggle("fim", restante === 0);
      $("mesa-contagem").textContent = `${chutes.size}/${jogadores.length}`;
    };
    const tique = () => {
      restante -= 1;
      horarios.forEach((h, id) => { if (h === DURACAO - restante && quem(id)) registrar(id, palpites[id - 1]); });
      atualizar();
      if (conferirFim()) return;
      musica(restante);
      depois(1000, tique);
    };
    atualizar();
    musica(restante);
    depois(1000, tique);
    aoSair = (j) => {
      $("mesa").querySelector(`[data-id="${j.id}"]`)?.remove();
      chutes.delete(j.id);
      $("mesa-contagem").textContent = `${chutes.size}/${jogadores.length}`;
      if (!respostasEncerradas) conferirFim();
    };
  }

  function registrar(id, valor) {
    chutes.set(id, valor);
    $("mesa").querySelector(`[data-id="${id}"]`).classList.add("respondeu");
    $("mesa-contagem").textContent = `${chutes.size}/${jogadores.length}`;
  }

  function conferirFim() {
    const todos = chutes.size === jogadores.length;
    if (respostasEncerradas) return true;
    if (!todos && restante > 0) return false;
    respostasEncerradas = true;
    limparRelogios();
    musica(restante, todos);
    document.body.classList.remove("tenso");
    document.body.classList.toggle("acompanhando", !espectador);
    $("form-palpite").hidden = true;
    const motivo = todos ? "Todo mundo respondeu!" : "Tempo esgotado!";
    $("erro-palpite").textContent = `${motivo} Hora de votar.`;
    depois(2500, abrirVotacao);
    return true;
  }

  $("form-palpite").addEventListener("submit", (e) => {
    e.preventDefault();
    const texto = $("palpite").value.trim().replace(",", ".");
    if (!/^\d+(\.\d+)?$/.test(texto)) {
      $("erro-palpite").textContent = "Digite um número, sem ponto de milhar. Ex.: 1500 ou 4,5.";
      return;
    }
    $("erro-palpite").textContent = "";
    registrar(0, Number(texto));
    $("form-palpite").hidden = true;
    $("enviado").hidden = false;
    $("enviado").textContent = `Seu chute: ${valor(Number(texto))} ${partida[rodada].unidade ?? ""}`;
    document.body.classList.add("acompanhando");
    conferirFim();
  });

  /* ---------- Votar ---------- */
  // Chutes do menor para o maior: a ordem não pode lembrar a ordem dos jogadores.
  function listarChutes() {
    $("chutes").innerHTML = [...chutes.values()].sort((a, b) => a - b)
      .map((v) => `<li><span aria-hidden="true">?</span>${valor(v)}</li>`).join("");
  }

  function abrirVotacao() {
    mostrar("votar");
    votos = new Map();
    let escolhido = null;
    listarChutes();
    $("votar-titulo").textContent = "QUEM É O TROUXA?";
    $("votar-titulo").classList.remove("votado");
    $("votar").hidden = espectador;
    $("votar").disabled = true;
    $("votaveis").innerHTML = jogadores.filter((j) => j.id !== 0).map((j) =>
      `<li><button type="button" data-id="${j.id}" aria-pressed="false">${boneco(j.tipo)}<span class="nome">${j.nome}</span></button></li>`).join("");
    $("votaveis").hidden = espectador;
    $("votaveis-titulo").hidden = espectador;
    // Mostra quem falta votar (nunca em quem cada um votou), para a galera cobrar.
    const contar = () => {
      const faltam = jogadores.filter((j) => !votos.has(j.id));
      $("votos-contagem").textContent = faltam.length
        ? `${espectador ? "Votem no celular! " : ""}Falta votar (${faltam.length} de ${jogadores.length}):`
        : "Todo mundo votou!";
      $("faltam").innerHTML = faltam.map((j) =>
        `<li data-id="${j.id}">${boneco(j.tipo)}<span class="nome">${nomeDe(j)}</span></li>`).join("");
    };
    contar();

    $("votaveis").onclick = (e) => {
      const botao = e.target.closest("button");
      if (!botao || votos.has(0)) return;
      escolhido = Number(botao.dataset.id);
      $("votaveis").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === botao));
      $("votar").disabled = false;
    };
    let fechada = false;
    const conferirVotos = () => {
      contar();
      if (!fechada && jogadores.every((j) => votos.has(j.id))) {
        fechada = true;
        depois(1200, abrirRevelacao);
      }
    };
    const votou = (id, alvo) => {
      if (!quem(id)) return; // saiu antes de votar
      votos.set(id, alvo);
      conferirVotos();
    };
    aoSair = (j) => {
      chutes.delete(j.id);
      votos.delete(j.id);
      listarChutes();
      $("votaveis").querySelector(`[data-id="${j.id}"]`)?.parentElement.remove();
      if (escolhido === j.id && !votos.has(0)) {
        escolhido = null;
        $("votar").disabled = true;
      }
      conferirVotos();
    };
    $("votar").onclick = () => {
      $("votar").hidden = true;
      $("votaveis").hidden = true; // já votou: o destaque passa a ser quem falta
      $("votaveis-titulo").hidden = true;
      $("votar-titulo").textContent = `Você votou em ${quem(escolhido).nome.replace(/&#(\d+);/g, (m, c) => String.fromCharCode(c))}`;
      $("votar-titulo").classList.add("votado");
      votou(0, escolhido);
    };

    // Fictícios votam aos poucos, nunca em si mesmos; metade deles tende a acertar.
    const provavel = calcularTrouxas();
    jogadores.filter((j) => j.id !== 0).forEach((j) => depois(1500 + Math.random() * 6000, () => {
      const outros = jogadores.filter((o) => o.id !== j.id).map((o) => o.id);
      const certeiros = provavel.filter((id) => id !== j.id && quem(id));
      votou(j.id, certeiros.length && Math.random() < 0.5 ? sorteio(certeiros) : sorteio(outros));
    }));
  }

  $("encerrar-votacao").addEventListener("click", () => abrirRevelacao());

  /* ---------- Regras ---------- */
  // Proporção não faz sentido com ano nem com resposta zero: nesses casos vale a diferença.
  const usaProporcao = () => criterio === "proporcao" && !partida[rodada].ano && partida[rodada].certa !== 0;
  function distancia(id) {
    const chute = chutes.get(id), certa = partida[rodada].certa;
    if (!usaProporcao()) return Math.abs(chute - certa);
    if (chute <= 0) return Infinity;
    return Number(Math.max(chute / certa, certa / chute).toFixed(9));
  }

  // Trouxa: quem respondeu e ficou mais longe. Empatados são todos trouxas.
  function calcularTrouxas() {
    if (!chutes.size) return [];
    const maior = Math.max(...[...chutes.keys()].map(distancia));
    return [...chutes.keys()].filter((id) => distancia(id) === maior);
  }

  function pontuar() {
    trouxas = calcularTrouxas();
    jogadores.forEach((j) => {
      const partes = [];
      if (chutes.has(j.id)) {
        const posicao = [...chutes.keys()].filter((id) => distancia(id) < distancia(j.id)).length;
        if (posicao < 3) partes.push([3 - posicao, `${posicao + 1}º mais perto`]);
        if (chutes.get(j.id) === partida[rodada].certa) partes.push([1, "na mosca"]);
      }
      if (trouxas.includes(votos.get(j.id))) {
        partes.push([1, "achou o trouxa"]);
        j.acertosVoto += 1;
      }
      if (trouxas.includes(j.id)) j.vezesTrouxa += 1;
      j.ganhou = partes.reduce((soma, [n]) => soma + n, 0);
      j.motivos = partes.map(([n, motivo]) => `+${n} ${motivo}`).join(", ");
      j.pontos += j.ganhou;
    });
  }

  /* ---------- Revelação: votos, resposta e por último o trouxa ---------- */
  function abrirRevelacao() {
    mostrar("revelacao");
    pontuar();
    const p = partida[rodada];
    const total = jogadores.map((j) => [j, [...votos.values()].filter((v) => v === j.id).length])
      .filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    $("barras").innerHTML = total.length
      ? total.map(([j, n]) => `<li><span>${j.nome}</span><div class="barra" style="--parte:${(n / total[0][1]) * 100}%"></div><span>${n}</span></li>`).join("")
      : "<li>Ninguém votou.</li>";
    $("passo-resposta").hidden = true;
    $("passo-trouxa").hidden = true;
    $("ver-placar").hidden = true;
    $("revelar-trouxa").hidden = true;
    $("ver-placar").textContent = ultimaRodada() ? "VER O PÓDIO 🏆" : "VER PLACAR";
    $("resposta").textContent = `${valor(p.certa)} ${p.unidade ?? ""}`;
    $("criterio-aviso").textContent = usaProporcao() ? "Vale a proporção"
      : criterio === "proporcao" ? "Nesta pergunta vale a diferença" : "Vale a diferença";
    $("trouxa-titulo").textContent = trouxas.length > 1 ? "Os trouxas são..." : trouxas.length ? "O trouxa é..." : "Ninguém respondeu!";
    $("trouxas").innerHTML = trouxas.map((id) => {
      const j = quem(id);
      const votantes = jogadores.filter((v) => votos.get(v.id) === id);
      const resumo = votantes.length
        ? `<p class="destaque">${votantes.length === 1 ? "1 pessoa sacou" : `${votantes.length} pessoas sacaram`} (+1)</p>` +
          `<ul class="votantes">${votantes.map((v) => `<li>${boneco(v.tipo)}<span class="nome">${v.id === 0 ? "Você" : v.nome}</span></li>`).join("")}</ul>`
        : '<p class="destaque">Ninguém desconfiou!</p>';
      return `<div>${boneco(j.tipo)}<span class="nome">${j.nome}</span><p>chutou ${valor(chutes.get(id))}</p>${resumo}</div>`;
    }).join("");
    // A resposta aparece sozinha; o trouxa espera o comando do anfitrião.
    depois(2500, () => {
      $("passo-resposta").hidden = false;
      $("revelar-trouxa").hidden = false;
      $("revelar-trouxa").scrollIntoView({ behavior: "smooth", block: "end" });
    });
  }

  $("revelar-trouxa").addEventListener("click", () => {
    $("revelar-trouxa").hidden = true;
    $("passo-trouxa").hidden = false;
    $("ver-placar").hidden = false;
    $("ver-placar").scrollIntoView({ behavior: "smooth", block: "end" });
    const presentes = trouxas.filter((id) => quem(id));
    if (presentes.length) cenaTrouxa(presentes); // o cartão já fica pronto por baixo
  });

  /* ---------- Placar e prêmios ---------- */
  // O desempate (vindo do duelo) só vale entre quem tem os mesmos pontos.
  const comparar = (a, b) => b.pontos - a.pontos || b.desempate - a.desempate;
  const colocacao = (j) => 1 + jogadores.filter((o) => comparar(o, j) < 0).length;

  // Degraus na ordem 2º, 1º, 3º. Empatados dividem o mesmo degrau.
  function podio() {
    const coroa = '<svg class="coroa" viewBox="0 0 40 26" aria-hidden="true"><path d="M4 23L2 5l10 8 8-11 8 11 10-8-2 18z"/></svg>';
    return [[2, "🥈"], [1, "🥇"], [3, "🥉"]].map(([lugar, medalha]) => {
      const quem = jogadores.filter((j) => colocacao(j) === lugar);
      if (!quem.length) return "";
      const gente = quem.map((j) =>
        `<li>${lugar === 1 ? coroa : ""}${boneco(j.tipo)}<span class="nome">${j.id === 0 ? "Você" : j.nome}</span></li>`).join("");
      return `<div class="degrau lugar${lugar}"><ul>${gente}</ul>` +
        `<div class="bloco"><span class="medalha">${medalha}</span><b>${lugar}º</b><span>${quem[0].pontos} pts</span></div></div>`;
    }).join("");
  }

  function linhas(detalhar, aPartirDe = 1) {
    const ordem = [...jogadores].sort(comparar);
    return ordem.filter((j) => colocacao(j) >= aPartirDe).map((j) => {
      const posicao = colocacao(j);
      const detalhe = detalhar ? `<small>chutou ${chutes.has(j.id) ? valor(chutes.get(j.id)) : "nada"}${j.motivos ? `: ${j.motivos}` : ""}</small>` : "";
      return `<li data-id="${j.id}" class="${j.id === 0 ? "eu" : ""}"><span>${posicao}º</span>${boneco(j.tipo)}<span>${j.nome}${detalhe}</span><b>${j.pontos}</b></li>`;
    }).join("");
  }

  const ultimaRodada = () => rodada + 1 === partida.length;

  // Na última rodada o placar fica escondido, para o pódio ser surpresa.
  $("ver-placar").addEventListener("click", () => {
    if (ultimaRodada()) return resolverEmpates();
    mostrar("placar");
    $("placar").innerHTML = linhas(true);
    $("proxima").textContent = "Anfitrião: próxima rodada";
    aoSair = () => { $("placar").innerHTML = linhas(true); };
  });

  $("proxima").addEventListener("click", () => {
    if (jogadores.length < 4) return faltaGente();
    rodada += 1;
    abrirPergunta();
  });

  /* ---------- Duelo da bomba ---------- */
  let duelo, baralho = [], modoTeste = false;

  const acertou = (chute, certa) => Math.abs(chute - certa) <= certa * 0.1;
  const nomeDe = (j) => (j.id === 0 ? "Você" : j.nome);

  // Resolve primeiro o empate do 3º, depois o do 2º e por último o do 1º.
  function proximoEmpate() {
    for (const lugar of [3, 2, 1]) {
      const grupo = jogadores.filter((j) => colocacao(j) === lugar);
      if (grupo.length > 1) return [lugar, grupo];
    }
    return null;
  }

  function resolverEmpates() {
    const empate = proximoEmpate();
    if (empate) abrirDuelo(...empate);
    else abrirPremios();
  }

  function abrirDuelo(lugar, grupo) {
    mostrar("duelo");
    musica(0);
    duelo = { lugar, vivos: [...grupo], fora: 0, turno: 0, ativo: false };
    $("duelo-disputa").textContent = `Valendo o ${lugar}º lugar. Quem estiver com a bomba quando explodir, perde!`;
    $("duelo-pergunta").hidden = true;
    $("duelo-chutes").hidden = true;
    $("duelo-dica").textContent = "";
    $("duelo-historico").textContent = "Acerte (com até 10% de margem) para passar a bomba.";
    $("form-duelo").hidden = true;
    $("continuar").hidden = true;
    $("acender").hidden = false;
    $("vencedor").hidden = true;
    $("duelo-disputa").hidden = false;
    $("duelistas").hidden = false;
    desenharDuelistas();
    cenaEmpate(lugar, grupo);
    aoSair = sairDoDuelo;
  }

  // Quem sai no meio do duelo fica com a pior posição que restava.
  function sairDoDuelo(j) {
    const i = duelo.vivos.indexOf(j);
    if (i < 0) return;
    const eraDono = duelo.ativo && i === duelo.vez;
    duelo.vivos.splice(i, 1);
    j.desempate = duelo.fora;
    duelo.fora += 1;
    if (duelo.vivos.length === 1) {
      duelo.vivos[0].desempate = duelo.fora;
      duelo.ativo = false;
      limparRelogios();
      musica(0, true);
      ["form-duelo", "duelo-pergunta", "duelo-chutes", "acender", "duelo-disputa"].forEach((id) => { $(id).hidden = true; });
      $("duelo-dica").textContent = "";
      mostrarVencedor(duelo.vivos[0]);
    } else if (duelo.ativo) {
      if (i < duelo.vez) duelo.vez -= 1;
      duelo.vez %= duelo.vivos.length;
      if (eraDono) novaPergunta(`${j.nome} saiu.`);
      else desenharDuelistas();
    } else {
      desenharDuelistas();
    }
  }

  function desenharDuelistas() {
    const dono = duelo.ativo ? duelo.vivos[duelo.vez] : null;
    $("duelistas").innerHTML = duelo.vivos.map((j) =>
      `<li class="${j === dono ? "com-bomba" : ""}">${boneco(j.tipo)}<span class="nome">${nomeDe(j)}</span></li>`).join("");
  }

  $("acender").addEventListener("click", () => {
    limparRelogios();
    fecharCena();
    $("acender").hidden = true;
    $("duelo-pergunta").hidden = false;
    duelo.ativo = true;
    // No atalho de teste a bomba começa com você (primeiro da lista).
    duelo.vez = modoTeste ? 0 : Math.floor(Math.random() * duelo.vivos.length);

    // Tempo secreto: a música depende só do tempo que passou, para não entregar a explosão.
    const pavio = 40 + Math.floor(Math.random() * 36);
    let passou = 0;
    const queimar = () => {
      passou += 1;
      if (passou >= pavio) return explodir();
      musica(Math.max(4, 20 - Math.floor(passou / 3)));
      depois(1000, queimar);
    };
    musica(20);
    depois(1000, queimar);
    novaPergunta("");
  });

  function novaPergunta(aviso) {
    if (!baralho.length) baralho = embaralhar(PERGUNTAS_DUELO);
    [duelo.texto, duelo.certa] = baralho.pop();
    duelo.min = 0;
    duelo.max = null;
    $("duelo-pergunta").textContent = duelo.texto;
    $("duelo-dica").textContent = "";
    $("duelo-chutes").innerHTML = ""; // histórico vale só para a pergunta atual
    $("duelo-chutes").hidden = false;
    const dono = duelo.vivos[duelo.vez];
    const comQuem = dono.id === 0 ? "A bomba está com VOCÊ!" : `A bomba está com ${nomeDe(dono)}!`;
    $("duelo-historico").innerHTML = `${aviso} ${comQuem}`;
    vezDe(dono);
  }

  function vezDe(dono) {
    const turno = ++duelo.turno;
    desenharDuelistas();
    $("form-duelo").hidden = dono.id !== 0;
    $("form-duelo").reset();
    if (dono.id === 0) $("chute-duelo").focus({ preventScroll: true });
    else depois(2200 + Math.random() * 1300,() => { if (duelo.ativo && turno === duelo.turno) chuteFicticio(); });
  }

  // O fictício vai fechando a faixa conforme as dicas.
  function chuteFicticio() {
    const teto = duelo.max ?? Math.max(duelo.min * 2, duelo.certa * 2);
    const chute = Math.max(1, Math.round(duelo.min + (teto - duelo.min) * (0.3 + Math.random() * 0.4)));
    // Se errou, continua com a bomba e tenta de novo.
    if (!avaliar(chute)) vezDe(duelo.vivos[duelo.vez]);
  }

  function avaliar(chute) {
    const dono = duelo.vivos[duelo.vez];
    if (acertou(chute, duelo.certa)) {
      const aviso = `${nomeDe(dono)} acertou com ${numero(chute)} (era ${numero(duelo.certa)}).`;
      duelo.vez = (duelo.vez + 1) % duelo.vivos.length;
      novaPergunta(aviso);
      return true;
    }
    const mais = chute < duelo.certa;
    if (mais) duelo.min = Math.max(duelo.min, chute);
    else duelo.max = Math.min(duelo.max ?? chute, chute);
    $("duelo-dica").textContent = "";
    $("duelo-chutes").insertAdjacentHTML("afterbegin",
      `<li class="${mais ? "mais" : "menos"}"><b>${numero(chute)}</b><span>É ${mais ? "MAIS! ⬆" : "MENOS! ⬇"}</span></li>`);
    // Só os 4 mais recentes: os anteriores já sumiram no esmaecimento.
    while ($("duelo-chutes").children.length > 4) $("duelo-chutes").lastElementChild.remove();
    return false;
  }

  $("form-duelo").addEventListener("submit", (e) => {
    e.preventDefault();
    const texto = $("chute-duelo").value.trim();
    if (!duelo.ativo || duelo.vivos[duelo.vez].id !== 0) return;
    if (!/^\d+$/.test(texto)) {
      $("duelo-dica").textContent = "Só número inteiro!";
      return;
    }
    $("chute-duelo").value = "";
    avaliar(Number(texto));
  });

  function explodir() {
    limparRelogios();
    duelo.ativo = false;
    musica(0);
    const [perdeu] = duelo.vivos.splice(duelo.vez, 1);
    perdeu.desempate = duelo.fora;
    duelo.fora += 1;
    const acabou = duelo.vivos.length === 1;
    if (acabou) duelo.vivos[0].desempate = duelo.fora;
    desenharDuelistas();
    $("form-duelo").hidden = true;
    $("duelo-pergunta").hidden = true;
    $("duelo-chutes").hidden = true;
    $("duelo-dica").textContent = "";
    $("duelo-disputa").hidden = true; // a regra já foi explicada, não repete
    document.activeElement.blur(); // fecha o teclado do celular
    if (acabou) {
      mostrarVencedor(duelo.vivos[0]);
    } else {
      $("duelo-historico").textContent = `${nomeDe(perdeu)} saiu. O duelo continua!`;
      $("acender").hidden = false;
    }
    cenaExplosao(perdeu);
  }

  function mostrarVencedor(j) {
    const medalha = { 1: "🥇", 2: "🥈", 3: "🥉" }[duelo.lugar];
    $("duelistas").hidden = true;
    $("duelo-historico").textContent = "";
    $("vencedor").innerHTML = `${boneco(j.tipo)}<p class="gigante">${j.id === 0 ? "Você venceu!" : `${j.nome} venceu!`}</p>` +
      `<p class="destaque">${medalha} Fica com o ${duelo.lugar}º lugar</p>`;
    $("vencedor").hidden = false;
    $("continuar").textContent = proximoEmpate() ? "PRÓXIMO DUELO ⚔️" : "IR PARA O PÓDIO 🏆";
    $("continuar").hidden = false;
  }

  $("continuar").addEventListener("click", resolverEmpates);

  // Atalho do protótipo: você duela direto pelo 1º lugar.
  $("testar-duelo").addEventListener("click", () => {
    const eu = [$("apelido").value.trim() || "Você", document.querySelector("[name=boneco]:checked").value];
    jogadores = [eu, ...FICTICIOS].map(([n, t], i) => ({
      id: i, nome: seguro(n), tipo: t, desempate: 0, vezesTrouxa: 0, acertosVoto: 0,
      pontos: [9, 9, 7, 6, 4, 3, 2, 1][i],
    }));
    modoTeste = true;
    ausentes = [];
    definirModo(false, false);
    resolverEmpates();
  });

  function abrirPremios() {
    mostrar("premios");
    const premio = (titulo, campo, unidade, cor) => {
      const maximo = Math.max(...jogadores.map((j) => j[campo]));
      const nomes = maximo ? jogadores.filter((j) => j[campo] === maximo).map((j) => j.nome).join(", ") : "ninguém";
      return `<div class="caixa ${cor}"><h2>${titulo}</h2><p class="destaque">${nomes}</p>${maximo ? `<p>${maximo} ${unidade}</p>` : ""}</div>`;
    };
    $("premios").innerHTML =
      `<h2>Pódio</h2><div class="podio">${podio()}</div>` +
      premio("Maior trouxa da noite", "vezesTrouxa", "vez(es) trouxa", "rosa") +
      premio("Detector de trouxas", "acertosVoto", "voto(s) certeiro(s)", "verde");
    $("placar-final").innerHTML = linhas(false, 4);
  }

  $("de-novo").addEventListener("click", () => { rodada = 0; abrirLobby($("lobby-codigo").textContent); });

  /* ---------- Sair, remover e esperar ---------- */
  // Janela de pergunta: o jogo fica pausado enquanto ela está aberta.
  function perguntar(texto, opcoes) {
    pausar();
    $("modal-texto").textContent = texto;
    $("modal-botoes").replaceChildren(...opcoes.map(([rotulo, acao]) => {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "botao";
      botao.textContent = rotulo;
      botao.onclick = () => {
        $("modal").hidden = true;
        retomar();
        acao?.();
      };
      return botao;
    }));
    $("modal").hidden = false;
  }

  // Apelidos são guardados já escapados; para textContent precisa desfazer.
  const texto = (t) => t.replace(/&#(\d+);/g, (m, c) => String.fromCharCode(c));
  const emPartida = () => ["responder", "votar", "revelacao", "placar", "duelo"].includes(telaAtual);
  const marcarAusente = (j, sim) => $("mesa").querySelector(`[data-id="${j.id}"]`)?.classList.toggle("ausente", sim);

  function retirar(j) {
    if (!quem(j.id)) return;
    jogadores = jogadores.filter((o) => o !== j);
    ausentes.push(j);
    aoSair?.(j);
  }

  function esperar(j) {
    const nome = texto(j.nome);
    perguntar(`Aguardando ${nome} voltar... O jogo está pausado.`, [
      [`Simular: ${nome} voltou`, () => marcarAusente(j, false)],
      [`Continuar sem ${nome}`, () => retirar(j)],
    ]);
  }

  // No lobby e no final, quem sai só some. Durante a partida, o anfitrião decide na hora.
  function alguemSaiu(j) {
    if (!emPartida()) return retirar(j);
    marcarAusente(j, true);
    const nome = texto(j.nome);
    perguntar(`${nome} saiu da sala. Esperar ou continuar?`, [
      ["Esperar", () => esperar(j)],
      [`Continuar sem ${nome}`, () => retirar(j)],
    ]);
  }

  $("simular-saida").addEventListener("click", () => {
    // No duelo, simula a saída de um duelista, que é o caso que interessa testar.
    const lista = (telaAtual === "duelo" ? duelo.vivos : jogadores).filter((j) => j.id !== 0 && quem(j.id));
    if (lista.length) alguemSaiu(sorteio(lista));
  });

  // O anfitrião toca num boneco para remover.
  document.addEventListener("click", (e) => {
    if (!anfitriao) return;
    const alvo = e.target.closest("#lobby-lista [data-id], #mesa [data-id], #faltam [data-id], #placar [data-id]");
    const j = alvo && quem(Number(alvo.dataset.id));
    if (!j || j.id === 0) return;
    perguntar(`Remover ${texto(j.nome)} da sala?`, [["Remover", () => retirar(j)], ["Cancelar"]]);
  });

  function sairDaSala() {
    const outros = jogadores.filter((j) => j.id !== 0);
    const novo = anfitriao && outros.length ? ` O comando passou para ${texto(sorteio(outros).nome)} (sorteado).` : "";
    musica(0, true);
    jogadores = [];
    ausentes = [];
    definirModo(false, false);
    mostrar("entrar");
    $("saida-aviso").textContent = `Você saiu da sala.${novo}`;
    $("saida-aviso").hidden = false;
  }

  $("sair").addEventListener("click", () => perguntar("Sair da sala?", [["Sair", sairDaSala], ["Ficar"]]));

  // Menos de 4: volta ao lobby e espera. No protótipo, quem saiu retorna depois de um tempo.
  function faltaGente() {
    abrirLobby($("lobby-codigo").textContent);
    $("resumo-sala").textContent = "Menos de 4 jogadores. Esperando mais gente...";
    $("resumo-sala").hidden = false;
    depois(jogadores.length * 500 + 3000, () => {
      const voltam = ausentes.splice(0);
      jogadores = [...jogadores, ...voltam].sort((a, b) => a.id - b.id);
      voltam.forEach(adicionarNoLobby);
    });
  }

  musica(0); // fora da pergunta a música fica parada
})();
