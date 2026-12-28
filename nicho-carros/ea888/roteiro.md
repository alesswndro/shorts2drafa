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
| Carros | Cada carro em 3D girando no estúdio (~1,2 s cada), com o nome embaixo e o cofre em raio-x mostrando o EA888 lá dentro. Ordem: Golf GTI → Jetta GLI → Tiguan → Audi A3 → Porsche Macan (o arremate). | Whoosh leve na troca |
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
- Vídeo inteiro montado em `remotion/src/ea888/`: `motor.tsx` (motor), `carros.tsx` (carrega os 5 GLBs e abre o cofre em raio-x), `Carros3D.tsx` (motor no lugar dentro do carro), `Video.tsx` (cenas).
- Composições: `EA888` (inteiro), `EA888-teste` (montagem, 6 s), `EA888-teste-carros` (carros e contador, 7,8 s), `EA888-previa` (motor), `EA888-carros` (conferência dos carros). Renderizar com `--gl=angle`.
- Resolvidos: brilho das bielas, rótulos na borda, volante, "2.0", turbo tapando o motor, contorno do fundo do bloco.
- Modelos em `remotion/public/ea888/carros/` (fora do Git):

| Arquivo | Modelo | Autor (Sketchfab) | Licença |
|---|---|---|---|
| golf.glb | Golf GTI (é Mk7.5, apesar do título "2021") | ItsDiyor | CC BY 4.0 |
| jetta.glb | Jetta GLI 2025 | geyges | Sketchfab Standard |
| tiguan.glb | Tiguan R, simplificado de 2,1 mi pra 605 mil triângulos (original em tiguan-original.glb) | Nieve5677 | CC BY 4.0 |
| a3.glb | Audi A3 2021 | WillisChiejina | CC BY 4.0 |
| macan.glb | Macan Turbo 2019, com o "turbo" da tampa escondido | Ddiaz Design | **CC BY-NC-SA 4.0: não permite uso comercial** |

- Som: `node tools/som_ea888.mjs`. **Faltam os sons do EA888** em `public/ea888/sons/`: `marcha-lenta`, `partida` e `aceleradas` (.wav ou .mp3). Hoje a cama é a marcha lenta do 911, provisória; partida e ronco estão mudos.
- Falta: aprovar os testes, decidir a licença do Macan, sons, vídeo final, capas e descrição.
