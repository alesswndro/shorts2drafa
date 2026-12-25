# RX-7: o motor sem pistão (nicho carros, vídeo 1)

Nicho novo: explicar o funcionamento de modelos específicos de carro, com o modelo 3D do próprio carro, sons reais e visual realista.
**Nada** do visual cartoon dos shorts "Nessa cidade" (sem adesivo, carimbo, balão, granulado, pulos). Estúdio escuro, luz de cinema, reflexos,
câmera lenta e suave, indicações técnicas com linhas finas.

- Narração pronta: `remotion/public/rx7/voz.mp3` (46,1 s), voz Mateus (ElevenLabs `JWL4Gsr1uBONNeQF3VsB`, eleven_v4).
- Tempo de cada palavra: `remotion/public/rx7/align.json`.
- Música: tema do canal (`remotion/public/musica/tema-canal.mp3`), baixa. Ronco real do carro no fim, emendando no loop.

## Legenda
- Fonte **Soleil Bold** (o dono manda o .otf; sem o arquivo, usar Figtree Bold ou Outfit SemiBold).
- Texto branco, caixa preta translúcida (~60%) com cantos arredondados, 2–4 palavras por vez, ~68% da altura.
- Entra com fade curto. Sem pulo e sem cor de destaque.

## Narração (aprovada)
> Mano, esse motor não tem pistão. Nenhum. E mesmo assim passa dos oito mil giros.
> É o motor rotativo do Mazda RX-7. No lugar dos pistões, tem esse triângulo aqui girando dentro de uma carcaça oval.
> E olha que esperto: cada lado do triângulo faz as quatro fases sozinho. Admissão, compressão, explosão e escape. Uma volta do rotor, três explosões.
> Esse aqui tem dois rotores, só um ponto três litros… e dois turbos. Resultado? Duzentos e oitenta cavalos.
> Só que nem tudo são flores. Essas pontinhas aqui, as vedações de ápice, gastam. E o motor queima óleo de propósito pra lubrificar elas.
> Por isso todo dono de RX-7 que se preze anda com um litro de óleo no porta-malas.
> Agora escuta isso… é ele.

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

## Falta (o dono manda / baixar com licença conferida)
1. Fonte Soleil Bold (.otf/.ttf).
2. Modelo 3D do RX-7 FD (1992–2002) em GLB, licença comercial, < ~300 mil triângulos. O motor é modelado em código.
3. Sons limpos: marcha lenta, aceleração até giro alto, opcional válvula de alívio do turbo. Licença livre ou gravação própria.
4. Antes do vídeo inteiro: teste de 5 s (carro + efeito raio-x) pra aprovar o visual.

## Sons recebidos
Gravados da tela do vídeo "Mazda RX7 Compilation | Accelerations, Flames, Turbo Sounds" (canal 97robin97, YouTube). Risco de Content ID por ser áudio de vídeo de terceiro.
- `remotion/public/rx7/sons/rx7-azul.wav` (13,9 s): RX-7 azul, acelerações e passagens. O trecho do carro vermelho foi tirado (o dono não quer usar).
- `remotion/public/rx7/sons/rx7-adesivado.wav` (9,5 s): RX-7 adesivado.
- `remotion/public/rx7/sons/rx7-som3.wav` (10 s): terceiro vídeo (a imagem gravou toda preta, só tem áudio).
