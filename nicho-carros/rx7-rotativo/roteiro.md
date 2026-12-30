# RX-7: o motor sem pistão (nicho carros, vídeo 1)

Nicho novo: explicar o funcionamento de modelos específicos de carro, com o modelo 3D do próprio carro, sons reais e visual realista.
**Nada** do visual cartoon dos shorts "Nessa cidade" (sem adesivo, carimbo, balão, granulado, pulos). Estúdio escuro, luz de cinema, reflexos,
câmera lenta e suave, indicações técnicas com linhas finas.

- Narração pronta: `remotion/public/rx7/voz.mp3` (46,2 s), voz Mateus (ElevenLabs `JWL4Gsr1uBONNeQF3VsB`, eleven_v4).
- Tempo de cada palavra: `remotion/public/rx7/align.json`.
- Música: tema do canal (`remotion/public/musica/tema-canal.mp3`), baixa. Ronco real do carro no fim, emendando no loop.

## Legenda
- Fonte **SF Pro Display Bold** (`remotion/public/rx7/SFProDisplay-Bold.otf`; Medium também disponível). Substitui a Soleil e a Figtree.
- Texto branco, caixa preta translúcida (~60%) com cantos arredondados, 2–4 palavras por vez, ~68% da altura.
- Entra com fade curto. Sem pulo e sem cor de destaque.

## Narração (aprovada)
> Mano, esse motor não tem pistão. Nenhum. E mesmo assim passa dos oito mil giros.
> É o motor rotativo do Mazda RX-7. No lugar dos pistões, tem esse triângulo aqui girando dentro de uma carcaça oval.
> E olha que esperto: cada lado do triângulo faz as quatro fases sozinho. Admissão, compressão, explosão e escape. Uma volta do rotor, três explosões.
> Esse aqui tem dois rotores, só um ponto três litros… e dois turbos. Resultado? Duzentos e oitenta cavalos.
> Só que nem tudo são flores. Essas pontinhas aqui, as vedações de ápice, gastam. E o motor queima óleo de propósito pra lubrificar elas.
> Por isso todo dono de RX-7 que se preze anda com um litro de óleo no porta-malas.
> Agora escuta isso… é ele! (regravada com tom confiante, nada de sussurro)

## Cenas (tempos da narração real)
| Tempo | Imagem | Som |
|---|---|---|
| 0–6 s | Estúdio escuro, RX-7 FD de frente, farol aceso, câmera avançando devagar. Corte seco pro capô em "giros". | Marcha lenta |
| 6–12,7 s | Carroceria vira vidro (raio-x), motor aparece; câmera entra no cofre e chega no rotor em "triângulo". | Marcha lenta abafada |
| 12,7–17 s | Corte do motor: rotor triangular girando na carcaça (epitrocoide real), eixo excêntrico no centro. | Mecânico |
| 17–23 s | As 4 fases em cores discretas (azul admissão, amarelo compressão, laranja explosão, cinza escape), rótulo com linha fina em cada palavra. Contador "1 volta = 3 explosões". | Cada explosão pontuada |
| 23–30,2 s | Câmera recua: dois rotores, dois turbos. Números limpos: 1.3 L, 2 turbos, 280 cv. | Turbo enchendo |
| 30,2–39 s | Close extremo na ponta do rotor (vedação de ápice) com desgaste; gota de óleo injetada. | Rangido metálico sutil |
| 39–43,8 s | Porta-malas abre: o litro de óleo. | Porta-malas |
| 43,8–46,2 s | Carro inteiro, conta-giros subindo a 8 mil, câmera girando. Corte seco no pico → loop. | Ronco subindo |

## Materiais (em `remotion/public/rx7/`)
| Arquivo | O que é | Origem |
|---|---|---|
| `rx7-fd.glb` | RX-7 FD preto, 292.692 triângulos, 10 MB. Original com 361.450; só as rodas foram reduzidas, lataria intacta. Sem motor nem cofre. Vidro, faróis, rodas e lataria em peças separadas (materiais `Car_body`, `Glasswindow` etc.). | "Mazda RX-7", de wallon (realwallon), CC BY 4.0: https://sketchfab.com/3d-models/mazda-rx-7-45cb02e634ed477a9a04bb19813443f2 (baixado pelo espelho Objaverse, no Hugging Face) |
| `valvula-alivio.mp3` | Turbo e válvula de alívio de um carro passando (não é RX-7), 1,6 s, com ganho de 26 dB. | "Turbo Spooling and Blow Off.WAV", de EwanPenman11, CC0: https://freesound.org/s/659544/ |
| `SFProDisplay-Bold.otf`, `SFProDisplay-Medium.otf` | Fonte da legenda, dos rótulos e das capas (Bold). | Enviada pelo dono do canal. |

Aceleração e marcha lenta: ver "Sons recebidos" (são os que valem). A válvula veio da prévia em MP3 do Freesound; o WAV original exige login.
Crédito para a descrição do vídeo: modelo 3D "Mazda RX-7" por wallon (Sketchfab, CC BY 4.0, modificado).

## Produção
- Vídeo: composição `RX7` (`remotion/src/rx7/RX7.tsx`), 47,4 s. A narração acaba em 46,2 s e o ronco segue sozinho até o corte.
- Motor em código: `remotion/src/rx7/motor.tsx`. Teste aprovado: composição `RX7-teste`.
- Som: `node tools/som_rx7.mjs` (dentro de `remotion/`) gera `public/rx7/mix.wav`, que não vai pro Git. Rodar antes de renderizar.
- Render: `npx remotion render RX7 out/rx7-rotativo/rx7.mp4 --gl=angle --crf=17`. Capas: `RX7-capa-9x16` e `RX7-capa-3x4`.

## Sons recebidos
Gravados da tela do vídeo "Mazda RX7 Compilation | Accelerations, Flames, Turbo Sounds" (canal 97robin97, YouTube). Risco de Content ID por ser áudio de vídeo de terceiro.
- `remotion/public/rx7/sons/rx7-azul.wav` (13,9 s): RX-7 azul, acelerações e passagens. O trecho do carro vermelho foi tirado (o dono não quer usar).
- `remotion/public/rx7/sons/rx7-marcha-lenta.wav` (10 s): marcha lenta, carro parado (abertura e raio-x).
