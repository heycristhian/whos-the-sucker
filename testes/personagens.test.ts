// Parte 5: a lista de personagens (data-model.md: Personagem) e o servidor aceitando cada um.
import { describe, expect, it } from "vitest";
import { BONECOS, ERROS, MAX_PERSONAGENS, PERSONAGENS } from "../compartilhado/mensagens.ts";
import { montarMesa, novoCanalAtendido } from "./apoio.ts";

describe("personagens (T012)", () => {
  it("lista com no máximo 16 ids únicos, menina primeiro, menino e menina presentes", () => {
    expect(BONECOS.length).toBeLessThanOrEqual(MAX_PERSONAGENS);
    expect(new Set(BONECOS).size).toBe(BONECOS.length);
    expect(BONECOS[0]).toBe("menina");
    expect(BONECOS).toContain("menino");
  });

  it("todo personagem tem nome de 1 a 16 letras, e só os da lista têm nome", () => {
    expect(Object.keys(PERSONAGENS).sort()).toEqual([...BONECOS].sort());
    for (const id of BONECOS) {
      expect(PERSONAGENS[id].nome.length).toBeGreaterThan(0);
      expect(PERSONAGENS[id].nome.length).toBeLessThanOrEqual(16);
    }
  });

  it("o servidor aceita entrar com cada personagem, inclusive repetido", () => {
    const mesa = montarMesa(0, { anfitriaoJoga: false }); // a sala cheia: um jogador por personagem
    for (const [i, boneco] of BONECOS.entries()) {
      const r = mesa.salas.entrarSala(novoCanalAtendido(mesa.salas), { codigo: mesa.codigo, apelido: `P${i}`, boneco });
      expect(r.ok, boneco).toBe(true);
    }
    const vistos = mesa.anfitriao.ultimaFoto().jogadores.map((j) => j.boneco);
    expect(vistos).toEqual(BONECOS);
    const repetido = montarMesa(2); // J1 menina e J2 menino; outra menina entra também
    const r = repetido.salas.entrarSala(novoCanalAtendido(repetido.salas), { codigo: repetido.codigo, apelido: "Lia", boneco: "menina" });
    expect(r.ok).toBe(true);
  });

  it("o servidor recusa um personagem fora da lista", () => {
    const mesa = montarMesa(1);
    const canal = novoCanalAtendido(mesa.salas);
    const r = mesa.salas.entrarSala(canal, { codigo: mesa.codigo, apelido: "Zé", boneco: "bobesponja" as never });
    expect(r).toEqual({ ok: false, erro: ERROS.pedidoInvalido });
  });
});
