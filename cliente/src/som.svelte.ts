// Motor de som do jogo (parte 4). Música e efeitos sintetizados no próprio aparelho, sem arquivos
// de áudio (FR-001, research.md §1). Este arquivo só executa: quem decide o que toca é a trilha
// (trilha.ts) e os componentes das cenas, que pedem os efeitos (contracts/som.md).
//
// O nome termina em .svelte.ts porque `som.ligado` é reativo: o botão de som se redesenha sozinho.
import { ABAIXAR, ALCANCE, ATAQUE_SECO, ATAQUE_SUAVE, EFEITOS, entradaDaNota, MESTRE, MUSICA, pontosDoLimitador } from "./mistura.ts";
import { tensaoDoChute, type Trilha } from "./trilha.ts";

// Os quatro das cenas (parte 4) e os sete dos momentos e das ações (parte 7, research.md §4).
export type Efeito =
  | "abertura"
  | "acerto"
  | "bum"
  | "trouxa"
  | "plim"
  | "campainha"
  | "tada"
  | "placar"
  | "fanfarra"
  | "clique"
  | "pop";

/* ---------- Preferência: ligado ou desligado, guardada no aparelho (research.md §8) ---------- */

const CHAVE_SOM = "quem-e-o-trouxa:som";

function lerPreferencia(): boolean {
  try {
    return localStorage.getItem(CHAVE_SOM) !== "desligado";
  } catch {
    return true; // navegação privada sem armazenamento: fica o padrão, ligado (FR-002)
  }
}

function gravarPreferencia(ligado: boolean): void {
  try {
    if (ligado) localStorage.removeItem(CHAVE_SOM);
    else localStorage.setItem(CHAVE_SOM, "desligado");
  } catch {
    // sem armazenamento: vale só até recarregar
  }
}

/**
 * Estado que o botão e o aviso leem. `travado` (parte 8): o som está ligado, mas o navegador só deixa
 * tocar depois de um toque na tela (ainda não liberado, ou não voltou sozinho depois de minimizar).
 */
export const som = $state({ ligado: lerPreferencia(), travado: false });

/* ---------- Áudio ---------- */

const JANELA_S = 0.15; // quanto da música fica agendado à frente (research.md §4)

let audio: AudioContext | null = null;
let mestre: GainNode | null = null;
let barramentoEfeitos: GainNode | null = null;
let barramentoMusica: GainNode | null = null;
let silencio: HTMLAudioElement | null = null;

let trilha: Trilha = { musica: "nenhuma" };
let passo = 0; // batida da música atual
let proxima = 0; // instante (relógio do áudio) da próxima batida
const efeitosTocando = new Set<() => void>(); // cada um é a função que corta o efeito
let abaixadaAte = 0; // até quando a música fica mais baixa por causa de um efeito (research.md §9)
let reviver = false; // parte 8: voltou de segundo plano; o próximo toque suspende e retoma o áudio

/** Recalcula `som.travado` (parte 8, research.md §4). Com a página escondida, não há o que avisar. */
function atualizarTravado(): void {
  som.travado = som.ligado && !document.hidden && (audio === null || audio.state !== "running");
}

function podeTocar(): boolean {
  return som.ligado && audio !== null && audio.state === "running";
}

/**
 * Cria o áudio e o libera. Só funciona dentro de um toque ou tecla (regra dos navegadores,
 * research.md §2); por isso os ouvintes abaixo ficam sempre ativos: o iPhone pode suspender o
 * áudio de novo quando o jogador troca de app.
 */
function destravar(): void {
  if (!som.ligado) return;
  if (!audio) {
    const comSessao = navigator as Navigator & { audioSession?: { type: string } };
    if (comSessao.audioSession) comSessao.audioSession.type = "playback"; // toca no modo silencioso
    const Contexto = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audio = new Contexto();
    // Mistura da parte 6 (mistura.ts, contracts/som.md): barramentos → mestre → limitador → saída.
    const limitador = audio.createWaveShaper();
    limitador.curve = pontosDoLimitador();
    limitador.oversample = "4x"; // arredondar os picos sem chiado
    limitador.connect(audio.destination);
    mestre = audio.createGain();
    mestre.gain.value = MESTRE / ALCANCE; // a curva do limitador desfaz esta divisão (mistura.ts)
    mestre.connect(limitador);
    barramentoEfeitos = audio.createGain();
    barramentoEfeitos.gain.value = EFEITOS;
    barramentoEfeitos.connect(mestre);
    barramentoMusica = audio.createGain();
    barramentoMusica.gain.value = MUSICA;
    barramentoMusica.connect(mestre);
    setInterval(agendarMusica, 50);
    audio.addEventListener("statechange", atualizarTravado);
  }
  tocarSilencio();
  if (reviver) {
    // Parte 8: depois de minimizar, o Safari pode dizer que o áudio roda sem sair som. Dentro do
    // toque, faz o mesmo que desligar e religar no botão: suspende e retoma, nesta ordem.
    reviver = false;
    void audio.suspend();
    audio.resume().then(recomecarDeAgora, () => {}).finally(atualizarTravado);
  } else if (audio.state !== "running") {
    audio.resume().then(recomecarDeAgora, () => {}).finally(atualizarTravado);
  }
  atualizarTravado();
}

/** Depois de o áudio voltar a rodar, a música recomeça de "agora", sem recuperar o que passou. */
function recomecarDeAgora(): void {
  proxima = 0;
}

for (const evento of ["pointerup", "touchend", "click", "keydown"]) {
  document.addEventListener(evento, destravar, true);
}

// Em segundo plano o áudio é suspenso; ao voltar, a música recomeça de "agora", sem tocar o que
// ficou para trás (FR-009, research.md §4).
document.addEventListener("visibilitychange", () => {
  atualizarTravado();
  if (!audio) return;
  if (document.hidden) {
    reviver = true; // o primeiro toque na volta religa o áudio de vez (parte 8)
    void audio.suspend();
  } else if (som.ligado) {
    // Tenta voltar sozinho; se o navegador recusar sem toque, o aviso aparece (som.travado).
    audio.resume().then(recomecarDeAgora, () => {}).finally(atualizarTravado);
  }
});
atualizarTravado(); // antes do primeiro toque o som ainda não foi liberado

/**
 * iPhone sem `navigator.audioSession`: um áudio de silêncio em laço faz o Safari tratar a página
 * como reprodução de mídia, e aí o som toca mesmo com a chave do silencioso (research.md §3).
 * O silêncio é gerado aqui (WAV de meio segundo), não é arquivo baixado. Nos outros aparelhos não é
 * preciso, e no Android ele mostraria um aviso de mídia tocando.
 */
function tocarSilencio(): void {
  if ("audioSession" in navigator || !ehIphone()) return;
  if (!silencio) {
    silencio = new Audio(wavDeSilencio());
    silencio.loop = true;
    silencio.setAttribute("playsinline", "");
  }
  void silencio.play().catch(() => {});
}

function ehIphone(): boolean {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function wavDeSilencio(): string {
  const amostras = 4000; // 0,5 s a 8 kHz, 8 bits, mono
  const bytes = new Uint8Array(44 + amostras);
  const dados = new DataView(bytes.buffer);
  const texto = (pos: number, s: string) => [...s].forEach((c, i) => (bytes[pos + i] = c.charCodeAt(0)));
  texto(0, "RIFF");
  dados.setUint32(4, 36 + amostras, true);
  texto(8, "WAVEfmt ");
  dados.setUint32(16, 16, true);
  dados.setUint16(20, 1, true); // PCM
  dados.setUint16(22, 1, true); // mono
  dados.setUint32(24, 8000, true);
  dados.setUint32(28, 8000, true);
  dados.setUint16(32, 1, true);
  dados.setUint16(34, 8, true);
  texto(36, "data");
  dados.setUint32(40, amostras, true);
  bytes.fill(128, 44); // 128 é o silêncio no PCM de 8 bits
  return `data:audio/wav;base64,${btoa(String.fromCharCode(...bytes))}`;
}

/* ---------- Botão ---------- */

/** Liga ou desliga o som deste aparelho e guarda a escolha (FR-004 a FR-006). */
export function alternarSom(): void {
  som.ligado = !som.ligado;
  gravarPreferencia(som.ligado);
  if (som.ligado) {
    destravar(); // o toque no botão já é o gesto que libera o áudio
    return;
  }
  // Desligar: silêncio na hora, inclusive dos efeitos e do que já estava agendado.
  for (const cortar of [...efeitosTocando]) cortar();
  silencio?.pause();
  void audio?.suspend();
  atualizarTravado(); // desligado não tem aviso
}

/* ---------- Notas ---------- */

/** Uma nota curta com ataque e queda, como no protótipo (prototipo/musica.js). */
function nota(
  freq: number,
  inicio: number,
  duracao: number,
  volume: number,
  tipo: OscillatorType,
  destino: AudioNode,
  ataque = ATAQUE_SECO, // parte 10: os efeitos suaves passam ATAQUE_SUAVE
): void {
  const a = audio!;
  const osc = a.createOscillator();
  const ganho = a.createGain();
  osc.type = tipo;
  osc.frequency.value = freq;
  ganho.gain.setValueAtTime(0.0001, inicio);
  ganho.gain.exponentialRampToValueAtTime(volume, inicio + entradaDaNota(duracao, ataque));
  ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
  osc.connect(ganho).connect(destino);
  osc.start(inicio);
  osc.stop(inicio + duracao + 0.05);
}

/** Uma nota que escorrega de uma frequência para outra (assobio da bomba, trombone triste). */
function deslize(
  de: number,
  para: number,
  inicio: number,
  duracao: number,
  volume: number,
  tipo: OscillatorType,
  destino: AudioNode,
  ataque = 0.04, // a entrada de antes da parte 10; os efeitos suaves passam ATAQUE_SUAVE
): void {
  const a = audio!;
  const osc = a.createOscillator();
  const ganho = a.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(de, inicio);
  osc.frequency.exponentialRampToValueAtTime(para, inicio + duracao);
  ganho.gain.setValueAtTime(0.0001, inicio);
  ganho.gain.exponentialRampToValueAtTime(volume, inicio + entradaDaNota(duracao, ataque));
  ganho.gain.setValueAtTime(volume, inicio + duracao * 0.7);
  ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
  osc.connect(ganho).connect(destino);
  osc.start(inicio);
  osc.stop(inicio + duracao + 0.05);
}

/** Ruído (estrondo, rufar), gerado em memória e passado por um filtro grave. */
function ruido(inicio: number, duracao: number, volume: number, corteDe: number, cortePara: number, destino: AudioNode): void {
  const a = audio!;
  const quadros = Math.ceil(a.sampleRate * duracao);
  const buffer = a.createBuffer(1, quadros, a.sampleRate);
  const canal = buffer.getChannelData(0);
  for (let i = 0; i < quadros; i++) canal[i] = Math.random() * 2 - 1;
  const fonte = a.createBufferSource();
  fonte.buffer = buffer;
  const filtro = a.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.setValueAtTime(corteDe, inicio);
  filtro.frequency.exponentialRampToValueAtTime(cortePara, inicio + duracao);
  const ganho = a.createGain();
  ganho.gain.setValueAtTime(volume, inicio);
  ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
  fonte.connect(filtro).connect(ganho).connect(destino);
  fonte.start(inicio);
}

/* ---------- Música ---------- */

/**
 * A trilha da situação atual, pedida pelo App a cada foto (contracts/som.md). Pedir a mesma música
 * de novo não reinicia nada; no chute, só atualiza o tempo restante. Trocar de música recomeça do
 * zero, e nunca ficam duas tocando, porque só existe uma trilha atual (FR-008).
 */
export function tocarTrilha(nova: Trilha): void {
  if (nova.musica !== trilha.musica) {
    passo = 0;
    proxima = 0;
  }
  trilha = nova;
}

/** Chamado a cada 50 ms: agenda as batidas que caem na janela à frente (research.md §4). */
function agendarMusica(): void {
  if (!podeTocar() || trilha.musica === "nenhuma") return;
  const agora = audio!.currentTime;
  if (proxima < agora) proxima = agora + 0.02; // começou agora ou ficou para trás: nada de recuperar
  while (proxima < agora + JANELA_S) {
    const intervalo = trilha.musica === "chute" ? batidaDoChute(proxima, agora) : batidaDoDuelo(proxima);
    if (intervalo === null) return; // o tempo do chute acabou
    passo += 1;
    proxima += intervalo;
  }
  // Um efeito tocando deixa a música mais baixa (research.md §9).
  barramentoMusica!.gain.setTargetAtTime(agora < abaixadaAte ? MUSICA * ABAIXAR : MUSICA, agora, 0.05);
}

const ACORDE_MENOR = [1, 1.5, 1.189, 1.5]; // tônica, quinta, terça menor, quinta: clima de suspense

/**
 * Batida da música do chute (FR-010 a FR-012). O restante é o do cronômetro da tela: o da foto
 * menos o tempo desde que ela chegou, contado no instante em que a batida vai soar.
 */
function batidaDoChute(quando: number, agora: number): number | null {
  if (trilha.musica !== "chute") return null;
  const emMs = performance.now() + (quando - agora) * 1000;
  const restante = trilha.restanteMs - (emMs - trilha.recebidaEm);
  if (restante <= 0) return null;
  const tensao = tensaoDoChute(restante);
  const base = 110 * Math.pow(2, tensao.semitons / 12);
  const destino = barramentoMusica!;
  nota(base * ACORDE_MENOR[passo % 4]!, quando, 0.28, tensao.volume, "triangle", destino);
  if (passo % 4 === 0) nota(base / 2, quando, 0.5, 0.35, "sine", destino);
  if (tensao.tiqueTaque) nota(base * 8, quando, 0.07, 0.06, "square", destino);
  if (tensao.alarme) nota(base * 4.24, quando, 0.2, 0.08, "sawtooth", destino);
  return tensao.intervaloMs / 1000;
}

// A música do duelo já nasce no clima do fim do chute (rápida, aguda, dissonante) e fica assim do
// começo ao fim: tensa o tempo todo, sem nunca mudar perto da explosão.
const INTERVALO_DUELO_S = 0.24;
const BASE_DUELO = 165; // mi, na altura do fim da música do chute
const DESENHO_DUELO = [1, 1.059, 1, 1.414]; // tônica, segunda menor e trítono: notas que "brigam"

/**
 * Batida da música do duelo (FR-015). Andamento, tom e volume fixos: nada aqui depende do tempo da
 * bomba, que o aparelho nem conhece (FR-019, research.md §6).
 */
function batidaDoDuelo(quando: number): number {
  const destino = barramentoMusica!;
  nota(BASE_DUELO * DESENHO_DUELO[passo % 4]!, quando, 0.2, 0.35, "triangle", destino);
  if (passo % 4 < 2) nota(BASE_DUELO / 4, quando, 0.22, 0.45, "sine", destino); // coração: tum-tum
  nota(passo % 2 === 0 ? 1760 : 1320, quando, 0.05, 0.1, "square", destino); // tique-taque
  if (passo % 4 === 3) nota(BASE_DUELO * 4.24, quando, 0.15, 0.06, "sawtooth", destino); // alarme curto
  return INTERVALO_DUELO_S;
}

/* ---------- Efeitos ---------- */

/** Duração de cada efeito, em segundos (para abaixar a música e limpar). */
const DURACAO_EFEITO: Record<Efeito, number> = {
  abertura: 3.8,
  acerto: 0.7,
  bum: 1.6,
  trouxa: 4.4,
  plim: 0.5,
  campainha: 1.4,
  tada: 1.3,
  placar: 0.9,
  fanfarra: 3.2,
  clique: 0.06,
  pop: 0.15,
};

/**
 * Toca um efeito e devolve a função que o corta (pular a cena, FR-014 e FR-020). Com o som
 * desligado ou ainda não liberado, o pedido é descartado: o efeito não toca atrasado depois.
 */
export function tocarEfeito(nome: Efeito): () => void {
  if (!podeTocar()) return () => {};
  const a = audio!;
  const ganho = a.createGain();
  ganho.connect(barramentoEfeitos!);
  const t = a.currentTime + 0.01;
  MONTAR_EFEITO[nome](t, ganho);
  abaixadaAte = Math.max(abaixadaAte, t + DURACAO_EFEITO[nome]);

  let cortado = false;
  const cortar = () => {
    if (cortado) return;
    cortado = true;
    efeitosTocando.delete(cortar);
    if (!audio) return;
    ganho.gain.setTargetAtTime(0, audio.currentTime, 0.02);
    setTimeout(() => ganho.disconnect(), 200);
    abaixadaAte = Math.min(abaixadaAte, audio.currentTime);
  };
  efeitosTocando.add(cortar);
  setTimeout(() => {
    if (!cortado) {
      efeitosTocando.delete(cortar);
      ganho.disconnect();
    }
  }, DURACAO_EFEITO[nome] * 1000 + 300);
  return cortar;
}

const MONTAR_EFEITO: Record<Efeito, (t: number, destino: AudioNode) => void> = {
  // Abertura do duelo: no ritmo da cena (AberturaDuelo.svelte): pancada no "EMPATE!" (0,3 s),
  // no "VS" (2,2 s), assobio da bomba caindo (2,7 s) e o baque dela (3,5 s).
  abertura(t, destino) {
    for (const [quando, forca] of [[0.3, 0.9], [2.2, 0.7]] as const) {
      deslize(150, 45, t + quando, 0.45, forca, "sine", destino);
      ruido(t + quando, 0.25, forca * 0.4, 2000, 200, destino);
    }
    nota(392, t + 1.55, 0.18, 0.2, "triangle", destino, ATAQUE_SUAVE);
    nota(392, t + 1.75, 0.18, 0.2, "triangle", destino, ATAQUE_SUAVE);
    deslize(1800, 300, t + 2.7, 0.8, 0.12, "sine", destino, ATAQUE_SUAVE);
    deslize(120, 40, t + 3.5, 0.3, 0.8, "sine", destino);
  },
  // Acerto no duelo: três notas subindo, de "boa!".
  acerto(t, destino) {
    [1047, 1319, 1568].forEach((freq, i) => nota(freq, t + i * 0.09, 0.35, 0.22, "triangle", destino, ATAQUE_SUAVE));
  },
  // BUM: estrondo de ruído caindo para o grave, com dois tons graves por baixo (como no protótipo).
  bum(t, destino) {
    ruido(t, 1.5, 0.9, 3000, 60, destino);
    nota(70, t, 1.1, 0.5, "sawtooth", destino);
    nota(52, t, 1.3, 0.5, "square", destino);
  },
  // Cena do trouxa (CenaTrouxa.svelte): rufar no suspense e o trombone triste quando ele cai (2,1 s).
  trouxa(t, destino) {
    for (let i = 0; i < 16; i++) ruido(t + i * 0.11, 0.08, 0.08 + i * 0.01, 900, 300, destino);
    [392, 370, 349].forEach((freq, i) => deslize(freq, freq * 0.97, t + 2.1 + i * 0.45, 0.4, 0.16, "sawtooth", destino, ATAQUE_SUAVE));
    deslize(330, 262, t + 3.45, 0.9, 0.18, "sawtooth", destino, ATAQUE_SUAVE);
  },

  // Parte 7 (research.md §4). Cada efeito tem uma frequência que nenhum outro som usa (a "marca"),
  // para o roteiro de navegador saber qual tocou.

  // Plim: a pergunta apareceu. Duas notas brilhantes, dó 7 e sol 7 (marca: seno 2093 Hz).
  plim(t, destino) {
    nota(2093, t, 0.35, 0.18, "sine", destino, ATAQUE_SUAVE);
    nota(3136, t + 0.08, 0.4, 0.12, "sine", destino, ATAQUE_SUAVE);
  },
  // Campainha: o chute acabou. "Trim-trim" de sino: ré 6 com harmônicos (marca: seno 1175 Hz).
  campainha(t, destino) {
    for (const quando of [0, 0.28]) {
      nota(1175, t + quando, 1.1, 0.2, "sine", destino, ATAQUE_SUAVE);
      nota(2350, t + quando, 0.7, 0.08, "sine", destino, ATAQUE_SUAVE);
      nota(3525, t + quando, 0.4, 0.04, "sine", destino, ATAQUE_SUAVE);
    }
  },
  // Ta-dã: a resposta certa apareceu. "Ta" curto e "dããã" longo em ré maior (marca: quadrada 740 Hz).
  tada(t, destino) {
    nota(587, t, 0.12, 0.1, "square", destino, ATAQUE_SUAVE);
    for (const freq of [587, 740, 880]) nota(freq, t + 0.16, 1.1, 0.09, "square", destino, ATAQUE_SUAVE);
    nota(294, t + 0.16, 1.1, 0.25, "triangle", destino, ATAQUE_SUAVE);
  },
  // Placar: arpejo subindo, de mi 5 a sol 6 (marca: seno 988 Hz).
  placar(t, destino) {
    [659, 784, 988, 1319, 1568].forEach((freq, i) => nota(freq, t + i * 0.08, 0.45, 0.16, "sine", destino, ATAQUE_SUAVE));
  },
  // Fanfarra: o pódio apareceu. "Ta-ta-ta-tããã" e acorde final em mi bemol (marca: dente de serra 622 Hz).
  fanfarra(t, destino) {
    for (const [quando, freq, dur] of [[0, 466, 0.14], [0.18, 466, 0.14], [0.36, 466, 0.14], [0.54, 622, 0.9]] as const) {
      nota(freq, t + quando, dur, 0.12, "sawtooth", destino, ATAQUE_SUAVE);
      nota(freq / 2, t + quando, dur, 0.2, "triangle", destino, ATAQUE_SUAVE);
    }
    for (const freq of [622, 784, 932]) nota(freq, t + 1.6, 1.5, 0.09, "sawtooth", destino, ATAQUE_SUAVE);
    nota(311, t + 1.6, 1.5, 0.25, "triangle", destino, ATAQUE_SUAVE);
  },
  // Clique: chute ou voto aceito, só neste aparelho. Estalo agudo curtíssimo (marca: quadrada 2500 Hz).
  clique(t, destino) {
    nota(2500, t, 0.04, 0.06, "square", destino);
  },
  // Pop: alguém entrou no lobby. Dois "blips" subindo (marca: seno 1865 Hz).
  pop(t, destino) {
    nota(932, t, 0.07, 0.15, "sine", destino, ATAQUE_SUAVE);
    nota(1865, t + 0.05, 0.09, 0.12, "sine", destino, ATAQUE_SUAVE);
  },
};
