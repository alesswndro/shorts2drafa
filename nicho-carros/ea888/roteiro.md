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

## Estado (passado pro Claude do PC)
- Narração aprovada: `remotion/public/ea888/voz.mp3` (1,15×, 45,3 s), `align.json`, `roteiro.txt`.
- Motor em código: `remotion/src/ea888/motor.tsx` (EA888 com medidas reais 82,5 × 92,8 mm, biela 144, passo 88; cada peça tem "monta" 0→1).
- Vídeo: `remotion/src/ea888/Video.tsx` (composições `EA888`, `EA888-teste` = 4,6 s→10,6 s, `EA888-previa`). Rascunho da montagem até o CTA; falta carros, contador, final e o mix.
- Problemas vistos no rascunho: bielas estouram de brilho (bloom); rótulos cortam na borda; volante é um disco grande e chapado; "2.0" fica atrás do cabeçote; turbo tapa o motor no CTA; contorno do fundo do bloco polui no raio-x.
- Modelos dos carros (não vão pro Git, ficam em `remotion/public/ea888/carros/`): golf.glb (GTI 2021, Mk8, 260k tris), jetta.glb (GLI 2025, 385k), tiguan.glb (Tiguan R, 2,1 mi tris, 86 MB: precisa simplificar), a3.glb (A3 2021 = 8Y, 194k), macan.glb (Macan Turbo 2019, 148k: tirar o emblema "Turbo", o Turbo é V6).
- Falta: `tools/som_ea888.mjs` (copiar som_911) e os sons do EA888.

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
