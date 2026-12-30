# EA888: "você montou um…" (o motor que tá em todo lugar)

Formato **monta o motor**: o motor é montado peça por peça no estúdio escuro, sem dizer qual é. O CTA pede o chute
("qual motor você acha que acabou de montar") antes da revelação; depois aparecem os carros que usam ele.
Substitui o vídeo do A3 8V (`nicho-carros/a3-8v/`, que não vai ser feito).

## Narração (APROVADA; gerada e acelerada 1,15× = 45,3 s, pausas mantidas: `remotion/public/ea888/voz.mp3`)
> Imagina que você é um engenheiro alemão, e precisa criar um motor que caiba em quase tudo.
> Você começa pelo bloco: ferro fundido, quatro cilindros em linha.
> Embaixo, o virabrequim. Em cima dele, quatro pistões.
> Depois, o cabeçote de alumínio: dezesseis válvulas e dois comandos, puxados por corrente.
> E olha que esperto: você coloca o coletor de escape dentro do cabeçote, resfriado pela água do motor.
> Injeção direta, e pra fechar… um turbo. Dois litros.
> Mas antes: comenta aí qual motor você acha que acabou de montar.
> Parabéns, você montou um EA888.
> Ele tá no Golf GTI, no Jetta GLI, no Tiguan, no Audi A3… e até no Porsche Macan.
> De cento e oitenta a mais de trezentos cavalos, dependendo do carro.
> Agora escuta ele… com umas modificações básicas.

~125 palavras ≈ 47 s.

## Fatos para conferir
- EA888: família de motores 4 cilindros turbo de injeção direta do grupo VW (1.8 e 2.0 TSI/TFSI), desde 2008, hoje na 4ª geração.
- Bloco de ferro fundido (paredes finas na 3ª geração), cabeçote de alumínio, 16 válvulas, duplo comando, corrente de comando.
- Coletor de escape integrado ao cabeçote e refrigerado a água: a partir da 3ª geração.
- Carros mostrados (2.0 EA888): Golf GTI, Jetta GLI, Tiguan, Audi A3, Porsche Macan (versão de entrada 2.0, 2014–2024). Também usam: Golf R, S3, A4, Q5, Passat, Arteon…
- Potência: de 180 cv (1.8 TFSI do A3) a mais de 300 cv (Golf R / S3 mais novos) → "de 180 a mais de 300".

## Cenas
| Narração | Imagem | Som |
|---|---|---|
| "imagina que você é um engenheiro alemão" | Estúdio escuro, chão fosco, uma luz de cima. Nada na mesa ainda. | Cama baixa |
| "o bloco" | O bloco desce devagar e assenta; 4 cilindros vistos de cima, rótulo "4 EM LINHA". | Clique pesado |
| "virabrequim… quatro pistões" | Virabrequim entra por baixo e gira; pistões descem um a um nos cilindros (raio-x do bloco). | Clique em cada pistão, metal girando |
| "cabeçote… 16 válvulas, dois comandos, corrente" | Cabeçote desce e assenta; comandos encaixam; a corrente se fecha. Rótulos "16V", "DOHC". | Cliques |
| "coletor dentro do cabeçote" | Cabeçote em raio-x: os 4 dutos de escape se juntam lá dentro; água azul circulando em volta. | Água/whoosh leve |
| "injeção direta… um turbo. Dois litros." | Bicos encaixam; o turbo encaixa colado no cabeçote e começa a girar. Número "2.0" entra limpo. | Clique, turbo enchendo |
| CTA | Motor completo girando devagar no escuro; "Qual motor é esse?" no alto. | Cama |
| "Parabéns, você montou um EA888" | Luz acende no motor; título "EA888" em laranja. | Partida |
| Carros | Ver "Sequência dos carros" abaixo. | Whoosh leve na troca |
| "180 a mais de 300 cavalos" | Contador "180 → 300+ cv". | — |
| "escuta ele… modificações básicas" | Ronco sobe, corte seco no pico (loop). "Comenta qual motor você quer ver montado" no alto. | Ronco |

## Materiais que faltam
- **Sons de um EA888** (Golf GTI, Golf R, Jetta GLI ou A3/S3 2.0): marcha lenta parado (de série, pra cama da explicação) e aceleradas fortes de um **modificado** (catless/downpipe) pro ronco do final.
- **Modelos 3D (GLB) dos 5 carros**, cada um conferido na prévia de 4 vistas antes de usar (o primeiro 911 veio errado):
  - Golf GTI Mk7 ou Mk7.5 · Jetta GLI (Mk7) · Tiguan (Allspace, 2ª geração) · Audi A3 8V · Porsche Macan (95B).
  - Até ~300 mil triângulos cada; carroceria, vidros e rodas separados.
- Motor inteiro modelado em código (bloco, virabrequim, pistões, cabeçote, comandos, corrente, turbo).

## Estado
- Narração aprovada: `remotion/public/ea888/voz.mp3` (1,15×, 45,3 s), `align.json`, `roteiro.txt`.
- Vídeo inteiro montado em `remotion/src/ea888/`: `motor.tsx` (motor), `carros.tsx` (carrega os 5 GLBs e mostra em raio-x), `Carros3D.tsx` (motor no lugar dentro do carro), `Video.tsx` (cenas).
- Composições: `EA888` (inteiro), `EA888-teste` (montagem, 6 s), `EA888-teste-carros` (carros e contador, 9,7 s), `EA888-previa` (motor), `EA888-carros` (conferência dos carros). Renderizar com `--gl=angle`.
- Resolvidos: brilho das bielas, rótulos na borda, volante, "2.0", turbo tapando o motor, contorno do fundo do bloco.
- Modelos em `remotion/public/ea888/carros/` (fora do Git):

| Arquivo | Modelo | Autor (Sketchfab) | Licença |
|---|---|---|---|
| golf.glb | Golf GTI (é Mk7.5, apesar do título "2021") | ItsDiyor | CC BY 4.0 |
| jetta.glb | Jetta GLI 2025, sem o interior: de 385 mil pra 231 mil triângulos (original em jetta-original.glb) | geyges | Sketchfab Standard |
| tiguan.glb | Tiguan R, simplificado de 2,1 mi pra 292 mil triângulos (original em tiguan-original.glb) | Nieve5677 | CC BY 4.0 |
| a3.glb | Audi A3 2021 | WillisChiejina | CC BY 4.0 |
| macan.glb | Macan Turbo 2019, com o "turbo" da tampa escondido | Ddiaz Design | **CC BY-NC-SA 4.0: não permite uso comercial** |

- Som: `node tools/som_ea888.mjs` com os sons reais: marcha lenta abafada como cama, partida pegando junto de "EA888" (31,72 s) e a aceleradas-1 inteira no final, a partir de 45,3 s. O vídeo dura 55,9 s: espera o ronco acabar (pedido do dono).
- Testes de som: `EA888-teste-som` (partida, 5,5 s) e `EA888-teste-final` (ronco, 13,5 s).
- **Pronto:** vídeo final `out/ea888/ea888.mp4` (55,9 s; `npx remotion render EA888 out/ea888/ea888.mp4 --gl=angle --crf=17`), capas `ea888-9x16.png` e `ea888-3x4.png` e as de mistério `ea888-misterio-*.png` (composições `EA888-capa-*`). Falta publicar.
- "Sequência dos carros" abaixo: já implementada.
- Macan: o dono decidiu usar este modelo mesmo (licença não comercial, avisado). Nomes de autor e placas conferidos: nenhum aparece no vídeo; os créditos vão na descrição.

## Sequência dos carros (decidido)
- O EA888 continua no centro; cada carro se forma em volta dele em **raio-x** (carroceria de vidro), com o motor brilhando no cofre.
- Troca com **corte seco**, whoosh bem leve; a câmera continua girando no mesmo ritmo (parece uma tomada só em que o carro muda).
- Nome pequeno embaixo, SF Pro Medium cinza espaçado: "VOLKSWAGEN GOLF GTI", "VOLKSWAGEN JETTA GLI", "VOLKSWAGEN TIGUAN R", "AUDI A3", "PORSCHE MACAN".
- **Cada carro entra 0,2 s ANTES da palavra** (imagem adiantada lê como sincronizada; atrasada parece delay). Não passar de 0,2 s.
- Cortes (narração acelerada, já com −0,2 s): Golf **33,40** · Jetta **34,51** · Tiguan **35,63** · Audi A3 **36,32** · Macan **37,71**.
- O Macan é o arremate: a luz acende inteira e ele sai do raio-x pra pintura sólida; fica até o contador "180 → 300+ cv" (entra em 38,92) e segue até "Agora escuta ele" (42,64).
- **Simplificar** antes de usar: Tiguan (2,1 mi → ≤ 300 mil triângulos) e Jetta (385 mil → ≤ 300 mil). Golf, A3 e Macan ficam como estão.
- **Padronizar o raio-x** dos cinco: mesmo vidro (mesma transparência), mesmo contorno azul frio `#7FB2FF` e mesma luz, igual ao motor. A cor original da pintura não aparece.
- **Macan em prata** (`#a9afb6`, metálico com verniz, igual ao RX-7) quando acende em pintura sólida no final. Esconder o emblema "Turbo".

## Sons (cortados dos vídeos do dono, que vieram com a tela preta: separados só pelo volume e pelo giro)
- `remotion/public/ea888/sons/ea888-partida.wav` (3,5 s): arranque e pega por volta de 0,8 s.
- `ea888-marcha-lenta.wav` (10 s): marcha lenta estável, pra cama.
- `ea888-aceleradas-1.wav` (10,6 s) e `ea888-aceleradas-2.wav` (7 s): aceleradas; o dono conferiu de ouvido: os 4 cortes estão certos. Ronco do final: **`ea888-aceleradas-1`** (escolha do dono).
