// Mesa redonda: um boneco por jogador, que muda conforme responde.
(function () {
  // No jogo final, cada pessoa escolhe o próprio boneco ao entrar na sala.
  const OUTROS = [
    ["Ana", "menina"], ["Bruno", "menino"], ["Carla", "menina"], ["Duda", "menina"],
    ["Edu", "menino"], ["Fê", "menina"], ["Gabi", "menina"], ["Hugo", "menino"],
    ["Igor", "menino"], ["Júlia", "menina"], ["Kadu", "menino"], ["Lari", "menina"],
    ["Marcelão", "menino"], ["Nanda", "menina"], ["Otávio", "menino"],
  ];

  const opcoes = new URLSearchParams(location.search);
  const total = Math.min(16, Math.max(4, Number(opcoes.get("jogadores")) || 8));
  const eu = opcoes.get("eu") === "menina" ? "menina" : "menino";

  const mesa = document.getElementById("mesa");
  const placar = document.getElementById("mesa-contagem");
  mesa.classList.toggle("cheia", total > 10);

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

  function desenhar(tipo) {
    return (
      '<svg viewBox="0 0 64 64" aria-hidden="true">' +
      CABELO[tipo].atras +
      '<circle class="rosto" cx="32" cy="32" r="22"/>' +
      CABELO[tipo].frente +
      '<ellipse class="olho" cx="24" cy="32" rx="3" ry="4"/><ellipse class="olho" cx="40" cy="32" rx="3" ry="4"/>' +
      (tipo === "menina" ? '<path class="cilios" d="M18 28l4 2M46 28l-4 2"/>' : "") +
      '<path class="boca-seria" d="M25 44h14"/>' +
      '<path class="boca-feliz" d="M23 40h18c0 12-18 12-18 0z"/>' +
      '<circle class="boca-susto" cx="32" cy="44" r="5"/>' +
      '<path class="suor" d="M55 22c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z"/>' +
      "</svg>"
    );
  }

  const bonecos = [["Você", eu], ...OUTROS.slice(0, total - 1)].map(([nome, tipo], i) => {
    // "Você" fica embaixo; os demais seguem em volta da mesa.
    const angulo = Math.PI / 2 + (i * 2 * Math.PI) / total;
    const el = document.createElement("div");
    el.className = "boneco";
    el.style.left = `${50 + 40 * Math.cos(angulo)}%`;
    el.style.top = `${50 + 41 * Math.sin(angulo)}%`;
    el.setAttribute("role", "img");
    el.innerHTML = `${desenhar(tipo)}<span class="nome">${nome}</span>`;
    mesa.appendChild(el);
    return el;
  });

  // Marca a opção em uso e preserva a outra ao trocar.
  document.querySelectorAll("[data-opcao]").forEach((link) => {
    const [chave, valor] = link.dataset.opcao.split("=");
    const destino = new URLSearchParams({ jogadores: total, eu });
    destino.set(chave, valor);
    link.href = `?${destino}`;
    if (String({ jogadores: total, eu }[chave]) === valor) link.setAttribute("aria-current", "true");
  });

  document.addEventListener("rodada", ({ detail: { restante, enviado, outros } }) => {
    bonecos.forEach((el, i) => {
      const respondeu = i === 0 ? enviado : i <= outros;
      el.classList.toggle("respondeu", respondeu);
      el.setAttribute("aria-label", `${el.textContent}: ${respondeu ? "já respondeu" : "ainda não respondeu"}`);
    });
    placar.textContent = `${outros + (enviado ? 1 : 0)}/${total}`;
    // Depois do chute (ou do fim do tempo), a mesa vira o destaque da tela.
    document.body.classList.toggle("acompanhando", enviado || restante === 0);
  });
})();
