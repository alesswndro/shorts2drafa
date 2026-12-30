# Vídeo longo 1: O Gol nasceu errado (documentário, 16:9, ~6 min)

Estado: **roteiro aprovado pelo dono** (29/12/2026). Voz ainda não gerada: falta confirmar a velocidade. Teste de motion: composição `GOL-motion` → `remotion/out/longo-gol/rascunhos/gol-teste-motion.mp4`, sem som (peças em `remotion/src/longogol/Motion.tsx`; fotos geradas por `GOL-foto-*`).

## Estilo (pedido do dono)
- Documentário: drone grave no fundo, voz mais séria e com pausa (proposta: menos que 1,15×, só nos longos; falta o dono confirmar).
- Reportagem escrita no meio da tela, rolando enquanto a voz fala, com um pouco de motion blur; a frase citada acende em laranja.
- Reportagem falada e comerciais da época (o dono procura no YouTube): numa janela no meio da tela, fundo escuro, trechos de 3 a 6 s.
- **Reportagem e comercial entram em qualquer ponto do vídeo, não só na abertura**, sempre com fade in e fade out juntos na imagem e no áudio (~0,5 s). Dois usos: mudo ou bem baixo por baixo da voz, ou a narração para e o trecho fala sozinho (drone abaixa) e depois a voz volta.
- **Fonte sempre embaixo da reportagem ou do vídeo, bem pequena** (nome do veículo e data). Layout do desenho do dono: tela toda preta, janela no meio (~71% da tela), fonte embaixo à direita. Pronto em `remotion/src/longogol/Reportagem.tsx` (demonstração: `GOL-reportagem`); vídeo 4:3 usa janela mais estreita, sem cortar.
- Bastante motion e B-roll, referência: canal Elementar (o dono vai mostrar exemplos). B-roll no lugar de 3D sempre que der, pra economizar animação.
- 3D em raio-x só pra explicar mecânica. O drone some antes de cada ronco.
- Nunca inventar página, manchete ou fala. Sem material, a frase vai escrita na tela com a fonte.

## Motion (referência: gravação do Elementar, acelerada em 2x e 3x; só inspiração, não copiar)
| Recurso | Onde no nosso vídeo |
|---|---|
| Foto ou vídeo de arquivo escurecido, com zoom lento e legenda pequena (o quê, ano) | Todo o B-roll |
| Página da matéria rola, escurece e só a frase citada fica acesa | Teste da Quatro Rodas (bloco 1) |
| Frase grande na tela preta, com o trecho importante grifado | Só citação real e com fonte |
| Fotos com borda branca caindo na mesa | Gol e Voyage, os dois irmãos (bloco 5) |
| Linha do tempo com faixas | 1980 ar, 1984 GT, 1985 água, 1987 líder, 1988 GTI (bloco 7) |
| Gráfico de barras crescendo sobre foto escurecida | Diferença de 385 carros em 2014 (bloco 9; buscar os números de vendas antes) |
| Mapa com ponto aceso | Taubaté (SP), último Gol (bloco 9) |
| Vídeo antigo passando dentro de uma TV de tubo | Um comercial só, o do lançamento (o resto na janela do desenho) |
| Número gigante com a explicação embaixo | "30,3 s", "27 anos", "8 milhões" |

Nosso: laranja #FF5A36 no lugar do amarelo e do vermelho, SF Pro, raio-x 3D. Ritmo da referência não medido (gravação acelerada).

## Narração
**1. Abertura**
Maio de 1980. A Volkswagen apresenta o carro que vai substituir o Fusca. [V1]
Ele é novo. É bonito. E tem um problema. A revista Quatro Rodas leva ele pra pista e mede o tempo de zero a cem. [R1]
Trinta segundos. Conta aí. Quando você chegar no trinta, ele chegou nos cem.
Porque debaixo do capô desse carro novo... ainda é um Fusca.
E mesmo assim, sete anos depois, ele era o carro mais vendido do Brasil. E ficou lá por vinte e sete anos. Essa é a história do carro que nasceu errado.

**2. O problema**
Nos anos setenta, a Volkswagen mandava no Brasil. E mandava com um carro só. [V2]
Mas o Fusca era um projeto dos anos trinta, e a concorrência já chegava com carro moderno. A fábrica precisava de um substituto. O projeto ganhou um código: BX. No comando da engenharia, um alemão: Philipp Schmidt. E o desenho saiu bom. Reto, baixo, tração na frente. No papel, era o carro certo. Faltava escolher o motor.

**3. A escolha**
E aqui vem a parte estranha. A Volkswagen já tinha um motor moderno no Brasil. Tava no Passat desde 1974, refrigerado a água. [V3]
Só que ele custava mais. Então a fábrica foi na prateleira, e pegou o motor do Fusca.

**4. O motor a ar**
É esse aqui. Quatro cilindros deitados, dois pra cada lado. Repara que não tem radiador nem mangueira. Quem esfria é o vento. Uma ventoinha sopra ar nessas aletas, e o calor vai embora. É simples, é barato e aguenta desaforo. Só que tem um preço. A temperatura sobe e desce o tempo todo, e motor que não controla o calor não pode ser muito apertado. Sobra barulho e falta força. No Fusca, ele ficava lá atrás. No Gol, veio pra frente. Escuta. [RONCO A AR, 5 s]
O povo não perdoou. Apelidaram de batedeira.

**5. A decepção**
No ano seguinte, a Volkswagen tentou consertar. Motor maior, 1600. De quarenta e dois, foi pra cinquenta e um cavalos. Melhorou. Mas ainda era motor a ar.
E o golpe veio de dentro de casa. Em 1981 nasceu o Voyage. [V4]
Mesma base, mesma fábrica, mesma família. E motor a água. Imagina você, com o Gol novo na garagem, vendo o irmão dele chegar com o motor que era pra ser seu.

**6. A virada**
Demorou até 1984. Gol GT, motor 1.8, a água. [V5]
Na ficha, noventa e nove cavalos. Dizem que tinha mais, e que a fábrica declarou menos porque acima de cem o imposto subia. No ano seguinte, a água chegou no Gol comum.
E olha a diferença. Agora os cilindros ficam em pé, em linha. Em volta deles, dentro do bloco, corre água. Ela pega o calor, vai até o radiador, esfria e volta. O tempo todo. Com a temperatura na mão, dá pra tirar muito mais força do mesmo tamanho de motor. Esse motor evoluiu, e ganhou um nome que você conhece. AP. [AP PEGANDO, 4 s]

**7. O topo**
Em 1987, o Gol virou o carro mais vendido do Brasil. O motor não fez tudo sozinho. Mas repara na data.
E no fim de 1988, no Salão do Automóvel, a Volkswagen mostrou isso aqui. [V6]
Gol GTI. O primeiro carro nacional com injeção eletrônica. Até ali, quem misturava ar e combustível era o carburador. Funciona, mas é no olho. Na injeção, um sensor mede o ar que entra, uma central faz a conta, e o bico solta só o combustível que precisa. Várias vezes por segundo. Em oito anos, o mesmo carro foi do motor do Fusca até aqui.

**8. A rua adotou**
Só que o melhor desse motor não tava no manual. O bloco é de ferro, grosso, simples de mexer. E o brasileiro descobriu que ele aguentava muito mais do que a fábrica pedia. Aí veio o turbo. [V7]
Ele usa o próprio escape pra girar uma turbina e empurrar mais ar pra dentro. Mais ar, mais combustível, mais força. O carro que nasceu com quarenta e dois cavalos hoje tem motor preparado passando dos mil. [AP TURBO, 5 s]
A batedeira virou lenda.

**9. O reinado e o fim**
Em 1994, ele ficou redondo, e o povo chamou de bolinha. [V8]
Mudou de cara, mudou de motor, e continuou em primeiro. Foi carro de família, de autoescola, de firma, de pista. Até 2014. Naquele ano, o Palio vendeu mais. Quanto a mais? Trezentos e oitenta e cinco carros. No ano inteiro.
Vinte e três de dezembro de 2022. Fábrica de Taubaté. Depois de quarenta e dois anos e uns oito milhões de carros, sai o último Gol. [V9]
A Volkswagen tinha feito uma série especial de despedida, com mil unidades. Mas o último de todos não era dela. Era um 1.0 básico. E foi vendido pra uma locadora.
O carro mais importante do Brasil se despediu do jeito que viveu. Trabalhando.

**10. Final**
Me conta: qual foi o Gol da sua família? Escreve o ano e a cor.
E antes de ir embora, escuta os dois. Primeiro, 1980. [RONCO A AR] E esse... é o AP. [RONCO AP, corte seco]

## Material de arquivo pra procurar
| Código | O que é | Busca no YouTube | Trecho |
|---|---|---|---|
| V1 | Comercial ou reportagem do lançamento do Gol | comercial Gol 1980 / propaganda lançamento Gol 1980 | 5 s |
| V2 | Comercial do Fusca nos anos 70, ou rua cheia de Fusca | comercial Fusca anos 70 | 5 s |
| V3 | Comercial do Passat | comercial Passat 1974 Volkswagen | 4 s |
| V4 | Comercial do Voyage | comercial Voyage 1981 | 4 s |
| V5 | Comercial do Gol GT | comercial Gol GT 1984 | 4 s |
| V6 | Comercial ou reportagem do Gol GTI | comercial Gol GTI 1989 / Gol GTI Salão do Automóvel 1988 | 6 s |
| V7 | Gol quadrado turbo na arrancada | Gol quadrado turbo arrancada (pedir ao dono do vídeo) | 5 s |
| V8 | Comercial do Gol bolinha | comercial Gol 1995 bolinha | 4 s |
| V9 | Reportagem do último Gol | último Gol fábrica Taubaté 2022 | 6 s |
| R1 | Página do teste na revista | Quatro Rodas maio 1980 teste Gol 1300 (foto ou scan) | rola 8 s |

## Cenas em 3D
Gol virando vidro com o boxer dentro (1) · boxer aberto com o ar nas aletas (4) · Gol e Voyage lado a lado em raio-x (5) · troca pelo motor em linha e água circulando (6) · carburador contra bico injetor em corte (7) · turbo no AP e contador "PREPARADO" (8) · barras de 1987 a 2013 e a diferença de 385 (9) · tela dividida com os dois motores (10).

## Fatos conferidos (dezembro de 2026) e força da fonte
- Forte: 1300 a ar em 1980; 1600 em 1981; Voyage a água em 1981; Passat a água em 1974; GT 1.8 em 1984; 1.6 a água em 1985; GTI no Salão de 1988 com injeção; líder de 1987 a 2013; Palio na frente em 2014 por 385 carros; fim em 23/12/2022, último era 1.0 e foi pra locadora; mais de 8 milhões.
- Teste da Quatro Rodas, maio de 1980: 0 a 100 em 30,3 s (30,27) e 124,7 km/h (AutoPapo e Autoentusiastas). Conferir na página da revista antes de mostrar.
- Fontes divergem: potência do 1300 (38, 42 ou 50 cv; 42 é a mais citada) e do 1600 (51 ou 56). Potência do GTI: não citar.
- Fonte fraca: apelido "batedeira" (1 fonte); GT declarado abaixo de 100 cv por imposto (por isso "dizem"); último Gol a ar no fim de 1986 (1 fonte); "mais de mil cavalos" (relato de preparadores: mostrar "PREPARADO").
- **Frentes diferentes:** o Gol de 1980 tinha faróis menores que os do Voyage de 1981 (não dizer "mesma frente"). O modelo 3D do Voyage tem a frente mais nova: não escrever 1981 nele.
- Sem fonte: vendas ruins em 1980. **Não afirmar que vendeu mal.**

## Materiais que faltam
Modelos: Fusca, Passat antigo, Gol com licença que permita uso comercial (o atual é CC BY-NC). Opcional: Gol bolinha. Passat e Fusca são opcionais se houver vídeo de arquivo bom. Sons: Fusca ou Gol a ar em marcha lenta e acelerando; drone (não achei nenhum no projeto nem nos Downloads).

## Fotos reais (pedido do dono: nas fotos com borda, carro de verdade, nunca 3D)
Em `remotion/public/longogol/fotos/`; as `-ok.jpg` são as cortadas e com placa borrada (`tools/fotos_gol.mjs`, precisa do sharp). Crédito pequeno na tela e na descrição.
| Arquivo | Origem (Wikimedia Commons) | Autor | Licença |
|---|---|---|---|
| voyage-1982 | Voyage1982.jpg | Py4nf | CC BY 4.0 |
| gol-antigo | Golmk1.jpg (ano não informado) | 2(L.L.K.)2 | domínio público |
| fusca | Fusca (17773740223).jpg | M H Mathias | CC BY 2.0 |
| gol-gl-1992 | Volkswagen Gol 1.8 GL 1992.jpg | RL GNZLZ | CC BY-SA 2.0 |
| gol-bolinha | Volkswagen Gol 1.6 Mi 1998 (15845262769).jpg | order_242 | CC BY-SA 2.0 |
| gol-gti | Vermelho2.jpg | Vfronza | CC BY-SA 4.0 |
| (descartada) | VW AP 1.6 Mi engine in Gol G2.jpg | veio de site de classificados | origem duvidosa |

Mapa: `GOL-mapa`, malha dos estados do IBGE em `remotion/public/longogol/br-uf.json`. Mesas: `GOL-fotos`.

## Onde paramos (29/12/2026)
- Motion aprovado pelo dono ("gostei"), trocando os carros 3D das fotos por fotos reais. Mapa feito, ainda sem retorno.
- Velocidade da voz do longo: **1,05×** (aprovado). Usar `voz-01-03.mp3`, `voz-04-06.mp3`, `voz-07-09.mp3`, `voz-10.mp3`.
- Narração: ~4.220 créditos no ElevenLabs (1 por caractere, eleven_v4, Mateus `JWL4Gsr1uBONNeQF3VsB`). O dono vai trocar de conta: conferir saldo e se a voz existe na conta nova antes de gerar.
- Com o dono: comerciais e reportagens (V1 a V9, com nome do canal), página da Quatro Rodas, drone, som de Gol ou Fusca a ar.
- Short do AP: o Escort aparece só 1,3 s (25,8 a 27,1 s); oferecido esticar até ~28 s, sem resposta.

### Narração: andamento
- Autorizado pelo dono: gastar o saldo da conta atual (2.655 créditos) e depois trocar de conta.
- Bloco 10 gerado: `remotion/public/longogol/voz/bruta-10.mp3` e tempos das palavras em `bruta-10.json` (135 créditos, sem acelerar).
- Blocos 1 a 3 gerados: `bruta-01-03.mp3` (78,6 s, 1.088 créditos; sem tempos por palavra, transcrever ou alinhar depois).
- Blocos 4 a 6 gerados: `bruta-04-06.mp3` (100,4 s, 1.412 créditos; sem tempos por palavra). Conta antiga esgotada, pode trocar.
- Blocos 7 a 9 gerados na conta nova: `bruta-07-09.mp3` e `voz-07-09.mp3` (1.608 créditos; sobram uns 8.390). **Narração completa**, uns 4 min 46 s a 1,05× somando os quatro arquivos. No áudio, "1.0 básico" virou "um Gol um ponto zero, básico".

### Links candidatos (achados por busca, ainda não assistidos)
- V1: youtu.be/Q47tKq1mgc8, 5RQ4gel4UQU · V2: 6ZZX5C2_KKA, SNs89USzkQ0 · V3: 78mMGG4F5xg, Ct-632RpRgM
- V4: 5yy7S-mTWt8 (1983), IWgp8wBBal4 · V5: VlxJbUP-OGg, MqncU2xq1KY · V6: r8EO-WCyzfM, biI5maEpd2M (Salão 1988)
- V7: falta achar · V8: yKavdnJr6TU, fX0KBRAYeGc · V9: gdh286_3wDc (CNN Brasil, escolhido pelo dono), reserva DEsot6Ojy2Y

### Vídeos de arquivo recebidos (29/12/2026)
Em `remotion/public/longogol/arquivo/` (fora do Git). Blocos 1 a 3 montados: `GOL-abertura` → `remotion/out/longo-gol/rascunhos/gol-blocos-1-3.mp4` (75 s, só voz e som baixo dos comerciais).
| Arquivo | Usar |
|---|---|
| 1-gol1980 | 16-20 s Gol visto de cima; 29-33 s lateral; 36-39,6 s traseira com placa GOL; 53 s painel |
| 2-fusca | 7,4-12 s os dois Fuscas |
| 3-passat | 2,3-7 s emblema; 40-43,8 s rua à noite |
| 4-voyage (1983) | 5-6,5 s passa na estrada; 19,5 s de cima; 24-25 s logo. Fita com defeito de cor |
| 5-gt | 11,7-13 s lateral; 22-29 s frente e "Gol GT 1.8, isso diz tudo" (letreiro "Arquivo Marckezini" na imagem) |
| 6-gti (Salão 1988) | 42-54 s traseira e roda; 72-77 s frente com placa Gol GTI |
| 8-gol1994 | 2,5 s; 15 s; 52,5-55 s |
| 9-cnn | É de novembro de 2022, anuncia o fim (não mostra o último carro). 72-80 s quadro com 8 milhões e 27 anos |
| 9r-ultimo | Último Gol na fábrica (0-160 s), etiqueta "LOCALIZA" em 140 s; fotos de divulgação da VW em 163-245 s |
Fotos tiradas daí: `fotos/vw-gol-frente.jpg`, `vw-gol-traseira.jpg` (Volkswagen, divulgação) e `com-*.jpg` (quadros dos comerciais).
Faltam: V7 (Gol turbo), página da Quatro Rodas, drone, som de motor a ar.

### Matérias escritas (rolando na janela)
Capturadas com `remotion/tools/captura_materia.mjs` em `remotion/public/longogol/materias/`; componente `Materia` em `Reportagem.tsx`. Teste das duas do bloco 9: `GOL-materias`.
- Abertura (9,45-13,75 s): AutoPapo, 14/12/2024, https://autopapo.com.br/noticia/o-primeiro-gol-1300/ . Trocar pela página da Quatro Rodas se o dono achar. A matéria fala em 50 cv (a voz diz 42); a legenda da foto não aparece.
- Bloco 9, 2014: Motor Show, 06/01/2015, https://motorshow.com.br/fiat-palio-e-o-mais-vendido-de-2014 . Palio 183.741, Gol 183.356 = 385 (bate com a voz; outras fontes dão 378, 381 e 386).
- Bloco 9, 2022: Vrum, 30/12/2022, https://www.vrum.com.br/mercado/volkswagen-gol-ultima-unidade/index.html . Último Gol básico, vendido à Localiza.

### Bloco 4 (motor a ar) montado
`GOL-bloco4` → `remotion/out/longo-gol/partes/gol-bloco4.mp4` (37,75 s). Motor em `remotion/src/longogol/motorAr.tsx` (boxer 77 × 69 mm), cenas em `Bloco4.tsx`; conferência: `GOL-previa-ar`.
- Falta o som real do motor a ar: preencher `SOM_AR` em `Bloco4.tsx` (silêncio de 28,95 a 33,95 s).
- Ventoinha na frente, estilo 911: AutoPapo. Correia, dutos e posição exata são simplificação, sem foto conferida.
- Curva de temperatura é ilustrativa (sem número). Raio-x usa o Gol 3D CC BY-NC.

### Bloco 5 (1600 e Voyage) montado
`GOL-bloco5` → `remotion/out/longo-gol/partes/gol-bloco5.mp4` (25,7 s), cenas em `remotion/src/longogol/Bloco5.tsx`. O 1600 cresce no diâmetro (77 → 85,5 mm, `diam` em `MotorAr`). Comercial do Voyage é de 1983 (o crédito diz). O motor do Voyage no raio-x é o AP modelado, sem injeção. Voz e som baixo do comercial; efeitos e drone no fim.

### Bloco 6 (a virada) montado
`GOL-bloco6` → `remotion/out/longo-gol/partes/gol-bloco6.mp4` (41,8 s), cenas em `remotion/src/longogol/Bloco6.tsx`, água e radiador em `agua.tsx`. Já tem o som real da partida do AP (`ap/sons/ap-partida.wav`); nivelar na mixagem final. Radiador e mangueiras em posição esquemática (no Gol real ele fica deslocado pro lado). Curvas de temperatura ilustrativas. A barra além de 100 cv não tem número: a fonte é fraca ("dizem").

### Bloco 7 (o topo) montado
`GOL-bloco7` → `remotion/out/longo-gol/partes/gol-bloco7.mp4` (36 s), cenas em `remotion/src/longogol/Bloco7.tsx`, carburador e injeção em corte em `mistura.tsx`. Os dois são esquemas didáticos (proporções livres, movimento em câmera lenta). O motor de "1988" na comparação é o MotorAP do Short, não uma réplica do 2.0 do GTI.

### Bloco 8 (a rua adotou) montado
`GOL-bloco8` → `remotion/out/longo-gol/partes/gol-bloco8.mp4` (30,3 s), cenas em `remotion/src/longogol/Bloco8.tsx`, turbo em corte em `turbo.tsx` (esquema didático). Pausa de 5 s na voz com o som real `ap-aceleradas-4.wav` e o Gol em raio-x; se o dono achar o V7 (Gol quadrado turbo), entra nesse trecho. Barras "fábrica pedia / aguentava" são ilustrativas; "+1.000 cv" sai como "segundo preparadores".

### Som dos comerciais por baixo da narração
Só fica mudo o que tem locutor falando: Fusca (blocos 1 a 3) e a entrevista do Salão (bloco 7). Gol, Passat, Voyage e GT seguem baixinhos (medidos como música, sem ritmo de fala; o dono confirma de ouvido).

### Bloco 9 (o reinado e o fim) montado
`GOL-bloco9` → `remotion/out/longo-gol/partes/gol-bloco9.mp4` (45,7 s), cenas em `remotion/src/longogol/Bloco9.tsx`. Só o comercial de 1994 toca baixinho (medido como música); CNN e 9r-ultimo ficam mudos. Placar de 2014: escala real que depois amplia a ponta das barras. As fotos de "Família/Autoescola/Firma/Pista" são ilustrativas (não são carros desses usos). Fotos novas `fotos/vw-{g4,novo,gti,last,obrigado}.jpg` tiradas do 9r-ultimo (Volkswagen, divulgação).
CUIDADO: no 9r-ultimo, de 54 a 62 s o carro é o Polo Track, não o Gol. Últimos Gol: 0-51 s e 62-66 s.

### Bloco 10 (final) montado
`GOL-bloco10` → `remotion/out/longo-gol/partes/gol-bloco10.mp4` (20,6 s), cenas em `remotion/src/longogol/Bloco10.tsx`. Ronco a ar em 9,2-13,4 s ainda em silêncio: preencher `SOM_AR` (aqui e no `Bloco4.tsx`) e ajustar `FORCA_AR` às aceleradas do áudio. Ronco do AP: `ap-aceleradas-1.wav`, corte seco em 19,99 s.

### Vídeo inteiro (rascunho)
`remotion/out/longo-gol/rascunhos/gol-completo-rascunho.mp4` (5 min 13 s): os dez blocos emendados sem mixagem.
Falta: som de motor a ar (blocos 4 e 10), drone, efeitos, mixagem final (média -17 dB, pico -1,5 dB), V7 (opcional), capa 16:9, título, descrição e créditos.

### Capas e descrição
`gol-16x9.png` e `gol-3x4.png` (composições `GOL-capa-16x9` e `GOL-capa-3x4`, `remotion/src/longogol/Capa.tsx`; motor 28% maior que o real pra ler no celular). Textos em `descricao.md`.

### Retorno do dono sobre o rascunho (29/12/2026)
- Telas de tópico de 2,8 s (`Topico.tsx`), voz parada, drone em fade: 1 O herdeiro do Fusca (33,9 s da abertura) · 2 O motor errado (antes do bloco 4) · 3 A água muda tudo (antes do 6) · 4 A rua adota o Gol (antes do 8) · 5 O triste fim do Gol (dentro do 9, antes de "Vinte e três de dezembro"). Renderizar com `--enforce-audio-track`, senão a voz desencontra na junção.
- Motores ~4 dB acima da voz (antes 8 a 19 dB) e com fade out longo.
- Final com roncos e tela tremendo reprovado: trocar por fechamento + CTA + tela final (texto novo esperando aprovação).

**10. Final (texto aprovado em 29/12/2026, voz `voz-final.mp3`, 1,05×; substitui o bloco dos roncos)**
Ele nasceu errado. Com o motor de outro carro, e vendo o irmão sair na frente. Só que o Brasil consertou ele. Na fábrica, na oficina, na garagem de casa.
Talvez seja por isso que quase todo mundo tem uma história com um Gol. Me conta a sua: qual foi o Gol da sua família? Escreve o ano e a cor.
E se você quer ver outro carro aberto desse jeito, se inscreve no 8 Mil Giros. Até o próximo.
Tela final: últimos ~13 s; quadro 820×461 em (980, 300) pro vídeo e círculo de 190 em (150, 640) pra inscrição.

### Mixagem final (29/12/2026)
`node tools/som_gol.mjs` junta as partes, soma drone, cama e efeitos e gera `out/longo-gol/gol-final.mp4` (5:44). O drone e somado aqui, por isso `DRONE` em `Topico.tsx` fica null.
- Antes de cada topico: ~1,3 s sem voz (`RESPIRO` em `Topico.tsx` + cena segurada nos blocos 5 e 7). Versao final com 5:49; a mixagem encaixa o som parte por parte pra nao atrasar nas emendas.

### Capas finais e TikTok (30/12/2026)
- Capas: `gol-16x9.png` e `gol-3x4.png` = composicoes `GOL-capa2-*` (as `GOL-capa-*` sao a versao antiga, escura).
- TikTok em 5 partes 9:16: composicoes `GOL-tiktok-1..5` (`TikTok.tsx`) em `out/longo-gol/tiktok-partes/`. Precisa de `public/longogol/gol-final.mp4` (copia do final) e de `legendas.json` (`node tools/legenda_gol.mjs`).
