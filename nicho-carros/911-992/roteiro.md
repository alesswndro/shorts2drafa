# Porsche 911 (992): o motor no lugar "errado"

Formato novo: **adivinha o carro**. O nome não é falado nem mostrado até a revelação; o CTA pede o chute logo antes de revelar.
Visual, legenda, voz e som seguem o vídeo do RX-7 (ver `CLAUDE.md`).

## Narração (aprovada)
> Mano, esse carro tem o motor no lugar errado: atrás do eixo traseiro. E foi isso que fez dele uma lenda.
> É um boxer: seis cilindros deitados, três de cada lado, os pistões indo e voltando juntos, igual os punhos de um boxeador.
> E olha que esperto: deitado, o motor fica lá embaixo e o carro gruda no chão. Três litros, dois turbos, e a versão S passa dos quatrocentos e cinquenta cavalos.
> Com o peso em cima das rodas de trás, ele sai que nem foguete.
> Só que numa curva mal feita, a traseira vira um pêndulo. A versão Turbo antiga tinha até apelido: fazedora de viúva.
> Ah, e o porta-malas fica na frente. Parece um carro bem popular aqui no Brasil, né? E não é coincidência.
> Mas antes de eu falar qual é: comenta aí qual carro você acha que é.
> É o Porsche 911. Geração 992.
> Agora escuta isso… é ele!

Arquivos em `remotion/public/p911/`: `voz.mp3` (52,2 s, pausas encurtadas; `voz-bruta.mp3` é o original de 54 s),
`align.json` (tempo de cada palavra; "911", "992" e "450" já em número pra legenda).

Tempos reais das frases: gancho 0–6,7 · boxer 6,9–14,4 · "olha que esperto" 14,7–19,5 · números 19,8–24,9 ·
foguete 25,2–28,5 · pêndulo 28,8–35,7 · porta-malas/Fusca 36,0–42,2 · CTA 42,5–46,2 · revelação 46,5–49,8 · "é ele!" 50,2–52,2.

## Fatos para conferir
- Motor atrás do eixo traseiro (não central): sim, desde o 911 original.
- 992 Carrera / Carrera S: boxer 6 cilindros, 3.0 litros, biturbo. Carrera S: 450 cv (992.1, 2019) e 480 cv (992.2, 2024) → "passa dos 450".
- Distribuição de peso: cerca de 38/62 (frente/trás).
- Boxer: pistões opostos se movem para fora e para dentro ao mesmo tempo, como punhos de boxeador (daí o nome).
- "Widowmaker" ("fazedora de viúva"): apelido do 911 Turbo 930 (anos 70/80), por causa da traseira que escapava com o turbo entrando de uma vez.
- Porta-malas dianteiro: sim.
- Fusca × 911: Ferdinand Porsche projetou o Fusca; o 911 veio do 356 (derivado do Fusca) e foi desenhado pelo neto, Ferdinand Alexander Porsche. Os dois têm motor boxer traseiro.

## Cenas (ajustar aos tempos reais acima)
| Tempo | Imagem | Som |
|---|---|---|
| 0–5 s | Escuro. Só detalhes de perto, recortados pela luz: a roda traseira, a grade do motor atrás. Nada da silhueta inteira. | Marcha lenta |
| 5–12 s | Carroceria vira vidro só na traseira: o motor aparece atrás do eixo, com uma linha fina marcando o eixo ("EIXO TRASEIRO"). | Marcha lenta abafada |
| 12–18 s | Motor boxer em código: virabrequim, 6 pistões opostos indo e voltando juntos; rótulo "3 + 3". | Mecânico |
| 18–26 s | Câmera desce na altura do chão: motor baixo, linha do centro de gravidade. Números limpos: 3.0 L · 2 turbos · 450+ cv. | Turbo enchendo |
| 26–30 s | Setas de peso nas rodas de trás (~62%); arrancada vista de lado, ainda na sombra. | Aceleração curta |
| 30–35 s | Vista de cima, carro em raio-x numa curva: a traseira balança como pêndulo (linha de trajetória). | Pneu chiando, baixo |
| 35–40 s | Capô dianteiro abre: porta-malas vazio no lugar do motor. | Capô |
| 40–43 s | Tudo escurece. Texto no alto: **Qual carro é esse?** | Marcha lenta |
| 43–46 s | Revelação: a luz acende, carro inteiro girando no estúdio, rótulo "PORSCHE 911 · 992". | Ronco começando |
| 46–49 s | "Agora escuta isso… é ele!" → ronco sobe, corte seco no pico (loop). Escrito em cima: "Comenta qual carro você quer ver". | Ronco |

## Materiais (em `remotion/public/p911/`)
| Arquivo | O que é | Origem e licença |
|---|---|---|
| `911-992.glb` | 911 Carrera 4S (992) 2019, 55 mil triângulos, 4,2 MB, peças separadas (pintura `car_vpnt…`, vidro, rodas, pinças) e até material de motor. Enviado pelo dono. | "2019 Porsche 911 Carrera 4S (992)", de Ddiaz Design, CC BY-NC-SA 4.0: https://sketchfab.com/3d-models/2019-porsche-911-carrera-4s-992-4e324fdfada24355aba3f34cf09a9552 |

- Modificado: original com 323.216 triângulos; só o interior foi reduzido, lataria intacta. Rodas separadas e materiais renomeados.
- Materiais: `Carroceria`, `Vidros`, `Farois_lanternas_vidro`, `Pneus`, `Rodas`, `Metais`, `Plasticos`, `Interior`, `Assoalho`, `Espelhos`, `Detalhes`.
- Rodas: nós `Roda_DE`, `Roda_DD`, `Roda_TE`, `Roda_TD` (dianteira/traseira, esquerda/direita), com o centro no eixo: girar em X. As pinças ficam paradas.
- Atenção: tem aerofólio fixo do aerokit, placas e o emblema "911 Carrera 4S" atrás (esconder antes da revelação). Não tem motor.
- O capô dianteiro faz parte da lataria: para a cena do porta-malas precisa ser recortado em código. O aerofólio é uma malha solta dentro de `Carroceria`; dá para separar se quiser o 911 sem ele.
- Crédito para a descrição do vídeo: modelo 3D "2019 Porsche 911 Carrera 4S (992)" por Ddiaz Design (Sketchfab, CC BY-NC-SA 4.0, modificado).
- `911-aerokit-errado.glb`: o primeiro modelo, descartado (frente de 991/997 GT3 e asa fixa; não é 992).

## Materiais que faltam
- **Sons reais de um 992 Carrera/Carrera S** (biturbo, não GT3, que é aspirado e soa diferente): marcha lenta parada e uma aceleração forte. Busca de 26/12/2026: nenhum gratuito confirmado como 992. Opções:
  - Pago, 992 Carrera S 2020 de verdade: "A Modest Porsche", da Steamboat Sound: https://www.asoundeffect.com/sound-library/a-modest-porsche-2020-911-992-carrera-s/ (royalty-free; conferir preço e licença na página).
  - Grátis, geração não informada: "vehicle car porsche 911 revving engine motor boxer", de jerry.berumen, CC BY 4.0, 52,6 s: https://freesound.org/s/772802/ (o WAV exige login).
  - Descartado: "porsche 911 carrera s autobahn", de mrpeet: é de 2011 e a licença proíbe uso comercial (CC BY-NC).
- Motor boxer: modelado em código (como o rotativo do RX-7).

## Sons recebidos (do dono, 3 gravações de tela sem imagem)
Cortes em `remotion/public/p911/sons/` (frequência medida: 6 cilindros, 3 explosões por volta → Hz × 20 = rpm):
- `992-partida.wav` (3,2 s): partida a frio (gravação 1).
- `992-marcha-lenta.wav` (8,4 s): marcha lenta acelerada de motor frio, ~1500 rpm, estável (gravação 1). Abertura e raio-x.
- `992-marcha-lenta-2.wav` (6,1 s): marcha lenta ~1600 rpm (gravação 3).
- `992-acelerada.wav` (7,2 s): uma acelerada parado até ~4800 rpm e volta (gravação 3).
- `992-aceleradas-seguidas.wav` (15,1 s): várias aceleradas seguidas (gravação 2).

## Decisões e estado (para continuar no terminal do PC)
- Cor: **amarelo original do modelo** (Racing Yellow, material `car_vpnt_911992Carrera4S`), com verniz; pinças amarelas originais.
- Orientação do GLB: frente em +Z, traseira em −Z (o material de motor fica em −Z). O GLB vem minúsculo (~0,045 de comprimento): normalizar pra 4,52 m.
- Vidro (`car_vgla…`) usa transmission: no render por software trocar por transparente (opacity ~0,35), como no RX-7.
- Motor boxer em código: `remotion/src/p911/boxer.tsx` (componente `Boxer`, em metros, virabrequim em Z, curso 76,4 mm, pistões opostos
  indo e voltando juntos, 2 turbos atrás). Ainda não testado em cena. Posição sugerida: centro ~0,32 m atrás do eixo traseiro, y ≈ 0,42.
- Prévia do modelo em 4 vistas: composição `P911-previa` (`remotion/src/p911/Previa.tsx`).
- **Teste de 5 s (próximo passo):** trecho 0–5,2 s da fala ("Mano, esse carro tem o motor no lugar errado: atrás do eixo traseiro.
  E foi isso que fez dele uma lenda."). Escuro, só detalhes da traseira de perto (roda traseira, grade do motor) com uma luz varrendo;
  em "atrás do eixo traseiro" (2,9–4,3 s) a traseira vira vidro (raio-x só de −Z até perto da cabine; rodas continuam sólidas),
  aparece o boxer atrás do eixo, linha fina azul no eixo com o rótulo "EIXO TRASEIRO". O carro inteiro não aparece.
  Copiar estúdio, shader de vidro, legenda e piso refletido de `remotion/src/rx7/Teste.tsx`. Som: `voz.mp3` + `992-marcha-lenta.wav` baixo + tema do canal.
- **Teste de 5 s: aprovado.** Composição `P911-teste` (`remotion/src/p911/Teste.tsx`), 5,33 s (vai até "E foi isso").
  Render: `npx remotion render P911-teste out/911-992/rascunhos/911-teste.mp4 --gl=angle --crf=16`. Som: `node tools/som_911_teste.mjs` → `mix-teste.wav`.
- `boxer.tsx` refeito: a fase dos pistões estava invertida em relação ao virabrequim; agora as manivelas opostas ficam a 180°. Turbo reaproveitado do RX-7.
  Posição usada: centro do motor em (0; 0,36; −1,63), eixo traseiro em (0; 0,354; −1,203). `EixoTraseiro` = câmbio em vidro, diferencial e semi-árvores.
- Escondidos em código até a revelação: brasão do cubo das rodas de trás (tampa lisa) e letreiro traseiro (`semLetreiro`).

## Produção (vídeo pronto)
- Vídeo: composição `P911` (`remotion/src/p911/P911.tsx`), 54,4 s. Carro, rodas e capô separados em `carro.tsx`; motor em `boxer.tsx`.
- Som: `node tools/som_911.mjs` (dentro de `remotion/`) gera `public/p911/mix.wav`, que não vai pro Git. Rodar antes de renderizar.
  Pneu, turbo, capô e cliques de luz são sintetizados; motor, partida e ronco são as gravações do dono.
- Render: `npx remotion render P911 out/911-992/rascunhos/911-992.mp4 --gl=angle --crf=17`. Capas: `P911-capa-9x16` e `P911-capa-3x4` → `911-992-9x16.png` e `911-992-3x4.png`.
- Capas de mistério (sem o nome, carro todo em raio-x): `P911-capa-misterio-9x16` e `P911-capa-misterio-3x4` → `911-992-misterio-*.png`.
- Cena a mais, fora da tabela: raio-x com "MOTOR" atrás e "PORTA-MALAS" na frente, na fala do carro popular (38,5–42,5 s).
- Cuidado: não usar `<primitive>` direto pra modelo que aparece em mais de uma cena; o R3F esvazia o objeto ao desmontar. Usar o `Obj` de `P911.tsx`.
- Pendente antes de publicar: a licença do modelo 3D (CC BY-NC-SA) não permite uso comercial.
