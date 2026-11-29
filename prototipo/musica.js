// Música de suspense gerada no navegador: acelera e sobe de tom perto do fim.
(function () {
  const botao = document.getElementById("som");
  let audio, proximaBatida, ligado = true, restante = 30, passo = 0, completo = false, pausada = false;

  function nota(freq, duracao, volume, tipo = "triangle") {
    const osc = audio.createOscillator();
    const ganho = audio.createGain();
    const agora = audio.currentTime;
    osc.type = tipo;
    osc.frequency.value = freq;
    ganho.gain.setValueAtTime(0.0001, agora);
    ganho.gain.exponentialRampToValueAtTime(volume, agora + 0.02);
    ganho.gain.exponentialRampToValueAtTime(0.0001, agora + duracao);
    osc.connect(ganho).connect(audio.destination);
    osc.start(agora);
    osc.stop(agora + duracao);
  }

  function batida() {
    clearTimeout(proximaBatida);
    if (!ligado || !audio || pausada || completo || restante <= 0) return;
    const tensao = 1 - restante / 30; // 0 no começo, 1 no fim
    const base = 110 * Math.pow(2, Math.floor(tensao * 8) / 12);
    const desenho = [1, 1.5, 1.189, 1.5]; // acorde menor, clima de suspense
    nota(base * desenho[passo % 4], 0.28, 0.25 + tensao * 0.15);
    if (passo % 4 === 0) nota(base / 2, 0.5, 0.35, "sine");
    if (restante <= 10) nota(base * 8, 0.07, 0.06, "square"); // tique-taque
    if (restante <= 5) nota(base * 4.24, 0.2, 0.08, "sawtooth"); // alarme
    passo += 1;
    proximaBatida = setTimeout(batida, 520 - tensao * 340);
  }

  function estouro() {
    nota(70, 1.1, 0.5, "sawtooth");
    nota(52, 1.3, 0.5, "square");
  }

  function mostrarBotao() {
    botao.textContent = ligado ? "🔊 Som ligado" : "🔇 Ligar som";
    botao.setAttribute("aria-pressed", ligado);
  }

  // O som começa ligado, mas o navegador só libera o áudio depois de um toque ou tecla.
  // No iPhone o toque só vale quando termina (touchend/click), e o áudio pode ser
  // suspenso de novo ao trocar de app: por isso os ouvintes ficam sempre ativos.
  function destravar() {
    if (!ligado) return;
    const novo = !audio;
    if (novo) {
      // Safari 16.4+: toca mesmo com o iPhone no modo silencioso.
      if (navigator.audioSession) navigator.audioSession.type = "playback";
      audio = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (novo || audio.state !== "running") audio.resume().then(batida);
  }
  ["touchend", "click", "keydown"].forEach((evento) => document.addEventListener(evento, destravar, true));

  botao.addEventListener("click", () => {
    ligado = !ligado;
    if (ligado) {
      destravar();
      batida();
    } else {
      clearTimeout(proximaBatida);
    }
    mostrarBotao();
  });
  mostrarBotao();

  // Jogo pausado (alguém saiu): a música para e depois continua.
  document.addEventListener("pausa", ({ detail }) => {
    pausada = detail;
    if (pausada) clearTimeout(proximaBatida);
    else batida();
  });

  // Efeitos das cenas em tela cheia.
  document.addEventListener("efeito", ({ detail }) => {
    if (!ligado || !audio) return;
    if (detail === "tambores") {
      // Rufar que cresce e termina num "tcharam" desafinado.
      for (let i = 0; i < 40; i += 1) setTimeout(() => nota(90 + (i % 2) * 15, 0.07, 0.08 + i * 0.009, "square"), i * 50);
      setTimeout(() => [196, 185, 98].forEach((f) => nota(f, 1.4, 0.2, "sawtooth")), 2100);
      return;
    }
    // Abertura do duelo: três pancadas graves e um acorde de tensão.
    [0, 500, 1000].forEach((ms) => setTimeout(() => nota(65, 0.45, 0.5, "sawtooth"), ms));
    setTimeout(() => [220, 262, 311].forEach((f) => nota(f, 1.6, 0.15, "sawtooth")), 2200);
  });

  document.addEventListener("rodada",({ detail }) => {
    const antes = restante;
    const jaCompleto = completo;
    restante = detail.restante;
    completo = detail.todos;
    if (!ligado || !audio) return;
    if (completo) {
      // Todos responderam: a música para e toca um sinal de "fechou".
      clearTimeout(proximaBatida);
      if (!jaCompleto) [523, 659, 784].forEach((freq, i) => setTimeout(() => nota(freq, 0.35, 0.3), i * 130));
    } else if (restante === 0 && antes > 0) {
      clearTimeout(proximaBatida);
      estouro();
    } else if (restante > antes || jaCompleto) {
      passo = 0; // tempo reiniciado
      batida();
    }
  });
})();
