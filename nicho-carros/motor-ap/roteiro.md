# Motor AP: "o Brasil se recusa a largar ele"

Formato **adivinha o motor** (ver `CLAUDE.md`). O nome só aparece na revelação. Visual de referência: EA888 (`remotion/src/ea888/`).
Carros (todos em raio-x): **Escort** no "até a Ford", **Voyage** e **Gol quadrado** na revelação. O Gol fica até o fim do ronco.

## Narração (APROVADA; versão 1, acelerada 1,15×: `remotion/public/ap/voz.mp3`, 45,1 s; tempos em `align.json`)
> Mano, esse motor saiu de linha faz mais de dez anos. E o Brasil se recusa a largar ele.
> A receita é simples: bloco de ferro, quatro cilindros em linha e só oito válvulas.
> Um comando só, puxado por correia. E de fábrica, nada de turbo.
> E olha que esperto: o bloco é tão parrudo que a galera coloca o turbo por conta própria. Resultado? Tem preparado passando dos mil cavalos.
> Foi com ele que o Brasil teve o primeiro carro nacional com injeção eletrônica. E até a Ford já usou.
> Só que nem tudo são flores: a correia tem prazo. Esqueceu de trocar, ele te deixa na rua.
> Mas antes de eu falar qual é: comenta aí qual motor você acha que é.
> É o AP, da Volkswagen. O motor do Voyage, da Parati, do Santana… e do Gol, inclusive o lendário GTI.
> Agora escuta isso… é ele!

## Fatos para conferir
- "AP" = Alta Performance, nome de propaganda usado a partir de 1985; internamente é o EA827. No Brasil essa família chegou em 1974, no Passat.
- Fim de linha: as fontes divergem entre 2012 (Parati) e 2013 (Gol G4) → "mais de dez anos" vale nos dois casos.
- Bloco de ferro, cabeçote de alumínio, 8 válvulas, 1 comando no cabeçote, correia dentada (o Gol GTI 16V é exceção, fica fora). Conhecimento geral, sem fonte aberta: **o dono confirma**.
- AP-2000 do Gol GTI: 82,5 × 92,8 mm, 120 cv. AP-1800: 81 × 86,4 mm.
- Gol GTI: mostrado no Salão de 1988, linha 1989, primeiro nacional com injeção eletrônica.
- Ford com motor AP (Autolatina): Escort, Del Rey, Belina e Pampa, a partir de 1989.
- Mais de mil cavalos: relato de preparadores, em motor quase todo refeito e às vezes sem o bloco original. Na tela: "PREPARADO".
- Não dizer que empena (ou não) válvula quando a correia arrebenta: sem fonte.

## Cenas (tempos estimados)
| Tempo | Narração | Imagem | Som |
|---|---|---|---|
| 0–6 s | "saiu de linha… se recusa a largar" | Motor no escuro, só o contorno; a luz corre pela tampa de válvulas (sem nome). | Marcha lenta |
| 6–12 s | "bloco de ferro… oito válvulas" | Bloco vira vidro: 4 pistões trabalhando, 8 válvulas acendem. Rótulos "4 EM LINHA", "8V". | Abafada, cliques |
| 12–17 s | "um comando só… correia… nada de turbo" | Câmera vai pra frente do motor: correia girando, comando em cima. Rótulo "1 COMANDO". | Metal girando |
| 17–26 s | "bloco parrudo… mil cavalos" | O turbo encaixa e gira; dutos em laranja. Contador 120 → 1.000+ cv, rótulo "PREPARADO". | Clique, turbo enchendo |
| 26–33 s | "injeção eletrônica… até a Ford" | Bicos encaixam e pulverizam; rótulo "1989 · INJEÇÃO ELETRÔNICA". Em "até a Ford", Escort em raio-x em volta do motor. | Cliques |
| 33–39 s | "a correia tem prazo" | Close na correia gasta; ela para e o motor apaga. | O motor morre |
| 39–43 s | CTA | Motor parado no escuro, "Qual motor é esse?" no alto. | Drone ou ambiente bem baixo |
| 43–50 s | "É o AP…" | Luz acende, título "AP" em laranja; Voyage em raio-x; Parati e Santana só no nome; Gol quadrado em raio-x em "e do Gol". Escrever só "VOLKSWAGEN GOL", nunca GTI (o modelo tem a frente antiga). | Partida |
| 50 s–fim | "é ele!" | Gol em raio-x girando, pistões acompanhando o ronco até o áudio acabar. "Comenta qual motor você quer ver" no alto. | Ronco |

## Aproveitado do EA888
Pistões, bielas, virabrequim, turbo, raio-x e sincronismo com o ronco. Refazer: bloco mais alto e inclinado, cabeçote 8V de um comando, correia, tampa, motor **longitudinal** no cofre.

## Modelos (em `remotion/public/ap/carros/`, fora do Git; prévia: composição `AP-carros`)
| Arquivo | Modelo | Autor (Sketchfab) | Licença | Triângulos | Observações |
|---|---|---|---|---|---|
| gol.glb | Volkswagen Gol | marcianozx | **CC BY-NC 4.0: não permite uso comercial** | 318 mil | vem de costas; sem placa; pneus com 110 mil triângulos (dá pra simplificar) |
| voyage.glb | Voyage GL 1.8 | lael.eugenio | CC BY 4.0 | 247 mil | vem de costas; placa "LW3D MODS" pra apagar; rodas da frente viradas |
| escort.glb | Escort XR3 1989 (escort-1986.glb, do EzoYEAHH, ficou de reserva) | Betoejo | CC BY 4.0 | 267 mil | frente certa do XR3 com motor AP; vem torto (girado na diagonal), endireitar e refazer a escala; sem placa visível na prévia |

## Sons (em `remotion/public/ap/sons/`, conferidos de ouvido pelo dono)
| Arquivo | O que é | Onde entra |
|---|---|---|
| ap-partida.wav (4,5 s) | arranque, pega por volta de 1,6 s | "É o AP" |
| ap-marcha-lenta-2.wav (15,5 s) | marcha lenta aprovada | cama da explicação |
| ap-marcha-lenta-1.wav (9,5 s) | mesma gravação da partida | reserva / logo depois da partida |
| ap-aceleradas-1.wav (9,2 s) | aspirado acelerando | ronco final |
| ap-aceleradas-3.wav (7,2 s) | AP turbo numa puxada na pista | "passando dos mil cavalos" |
| ap-aceleradas-4.wav (13,9 s) | turbo espirrando | "coloca o turbo por conta própria" |

A aceleradas-2 foi reprovada e apagada.

## Estado
- Vídeo inteiro: composição `AP` (53,7 s) → `remotion/out/motor-ap/motor-ap.mp4` (`--gl=angle --crf=17 --concurrency=3`). Rascunho com `--scale=0.5` (outras escalas dão altura quebrada e o render falha).
- Motor: `remotion/src/ap/motor.tsx`. Correia na frente (−X), admissão e escape em −Z (direita do carro), velas em +Z. Carros em raio-x: `src/ap/carros.tsx` (conferência: `AP-raiox`).
- Som: `node tools/som_ap.mjs` → `public/ap/mix.wav` (fora do Git; rodar antes de renderizar). Motor parado na cena da correia: ambiente real da garagem (`ap-ambiente.wav`), não silêncio.
- Capas: `motor-ap-9x16.png`, `motor-ap-3x4.png` e versões `-misterio-` (composições `AP-capa*`).
- Falta: aprovação do dono e publicar com os créditos dos modelos.
