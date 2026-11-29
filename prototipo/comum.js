// Protótipo descartável: comportamento igual nos três visuais, sem servidor.
(function () {
  const DURACAO = 30;
  const pedido = Number(new URLSearchParams(location.search).get("jogadores")) || 8;
  const TOTAL_JOGADORES = Math.min(16, Math.max(4, pedido));
  const $ = (id) => document.getElementById(id);

  let restante, relogio, enviado, outros;

  function mostrarRespondidos() {
    $("respondidos").textContent = `${outros + (enviado ? 1 : 0)} de ${TOTAL_JOGADORES} já responderam`;
  }

  // Avisa extras da página (mesa e música) sobre o andamento da rodada.
  function avisar() {
    const todos = todosResponderam();
    document.dispatchEvent(new CustomEvent("rodada", { detail: { restante, enviado, outros, todos } }));
  }

  function todosResponderam() {
    return enviado && outros === TOTAL_JOGADORES - 1;
  }

  // Com todos já tendo respondido, a contagem para na hora.
  function encerrarSeCompleto() {
    if (!todosResponderam()) return;
    clearInterval(relogio);
    document.body.classList.remove("tenso");
    $("erro").textContent = "Todo mundo respondeu! Hora de votar.";
  }

  function atualizarTempo() {
    $("tempo").textContent = restante;
    document.body.style.setProperty("--restante", restante / DURACAO);
    document.body.classList.toggle("tenso", restante <= 10 && restante > 0);
    document.body.classList.toggle("fim", restante === 0);
  }

  function encerrar() {
    clearInterval(relogio);
    if (!enviado) {
      $("palpite").disabled = true;
      $("enviar").disabled = true;
      $("erro").textContent = "Tempo esgotado! Você ficou sem responder.";
    }
  }

  function tique() {
    restante -= 1;
    // Os jogadores fictícios vão respondendo aos poucos.
    if (outros < TOTAL_JOGADORES - 1 && Math.random() < TOTAL_JOGADORES / 28) outros += 1;
    mostrarRespondidos();
    atualizarTempo();
    if (restante === 0) encerrar();
    encerrarSeCompleto();
    avisar();
  }

  function iniciar() {
    clearInterval(relogio);
    restante = DURACAO;
    enviado = false;
    outros = 2;
    $("form").reset();
    $("form").hidden = false;
    $("enviada").hidden = true;
    $("palpite").disabled = false;
    $("enviar").disabled = false;
    $("erro").textContent = "";
    mostrarRespondidos();
    atualizarTempo();
    avisar();
    relogio = setInterval(tique, 1000);
  }

  $("form").addEventListener("submit", (evento) => {
    evento.preventDefault();
    const texto = $("palpite").value.trim().replace(",", ".");
    if (!/^\d+(\.\d+)?$/.test(texto)) {
      $("erro").textContent = "Digite um número, por exemplo 4,5.";
      return;
    }
    enviado = true;
    $("erro").textContent = "";
    $("meu-palpite").textContent = texto.replace(".", ",");
    $("form").hidden = true;
    $("enviada").hidden = false;
    mostrarRespondidos();
    encerrarSeCompleto();
    avisar();
  });

  $("reiniciar").addEventListener("click", iniciar);
  iniciar();
})();
