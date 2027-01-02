# Canal de carros: regras e identidade

O canal agora é **só carros**: vídeos curtos mostrando como funciona um modelo específico, com o modelo 3D do próprio carro,
sons reais e visual realista. Os nichos antigos (série do Rafa 2D e "Nessa cidade" com boneco R6) **acabaram**: não fazer mais
vídeo nesses estilos nem usar as regras deles. O código antigo continua no repositório só como histórico.

**Referência de tudo:** o vídeo do RX-7 (`nicho-carros/rx7-rotativo/roteiro.md`, código em `remotion/src/rx7/`).
Todo vídeo novo copia esse jeito de fazer, a menos que o dono peça diferente.

## Nome do canal
**8 Mil Giros**: arroba `@oitomilgiros` (YouTube e TikTok já garantidos; Instagram pegar se estiver livre).
Kit do logo em `marca/8-mil-giros/` (código em `remotion/src/marca/Logo.tsx`, composições `Logo8-*`):
- Símbolo: conta-giros de linha fina, branco, com a faixa vermelha e o ponteiro em laranja `#FF5A36`.
- Foto de perfil: `logo-perfil-branco.png` (símbolo branco + laranja no preto).
- Marca d'água do YouTube: `logo-marca-dagua-quadrada.png` (só o símbolo, transparente).
- Logo horizontal, banner do YouTube (2560×1440) e marca d'água comprida.
- Nome escrito: "8 Mil" em SF Pro Bold branco, "GIROS" em SF Pro Medium cinza espaçado.
O kit do "Redline Garage" (`marca/redline-garage/`) foi descartado; fica só como histórico.

## Fluxo de trabalho
1. Propor o modelo de carro e o tema; o dono escolhe.
2. Mandar **roteiro + decorrer do vídeo (tabela de cenas) ANTES de gerar a fala**. O dono revisa os fatos técnicos.
3. Narração no ElevenLabs só depois de aprovado.
4. Pedir/buscar materiais: modelo 3D (GLB, de preferência < ~300 mil triângulos), sons reais, referências.
5. Teste de 5 s do visual antes do vídeo inteiro.
6. Vídeo, capas (9x16 e 3x4) e descrição.

## Roteiro e voz
- Tom de conversa com amigo, próximo de quem assiste: "mano", "olha que esperto", "resultado?" em 2–3 pontos, sem exagero. Sem palavrão.
- Gancho forte na 1ª frase (fato absurdo do carro).
- **CTA (a partir do 2º vídeo): formato "adivinha o carro".** O carro não é citado nem mostrado inteiro até a revelação
  (só mecanismo, detalhes de perto e sombra). Logo antes de revelar: "Mas antes de eu falar qual é: comenta aí qual carro você acha que é."
  (~3 s, com "Qual carro é esse?" escrito no alto). Um pedido só na fala. Ordem do fim: pistas → CTA → revelação → "Agora escuta isso… é ele!"
  → ronco → corte seco (loop). Durante o ronco fica escrito em cima, discreto: "Comenta qual carro você quer ver".
- Números técnicos sempre certos. Duração ~45 s (explicação pode passar um pouco dos 40 s).
- Voz: **Mateus - Brazilian Young Narrator** (ElevenLabs `JWL4Gsr1uBONNeQF3VsB`, eleven_v4). **Nunca sussurrado**: nada de `[softly]`/`[whispering]`; no fim usar tom confiante.
- **Velocidade (regra): toda narração é acelerada 1,15×** depois de gerada, sem mudar o tom (`ffmpeg -af atempo=1.15`), com as pausas acelerando junto. Guardar o original como `voz-bruta.mp3` e usar `voz.mp3`; legenda e cenas seguem os tempos da versão acelerada.

## Visual (nada de cara de animação feita por IA)
- Estúdio escuro (fundo `#07080B`), luz de cinema, reflexos, câmera lenta e suave. Sem adesivo, carimbo, balão, granulado, pulos ou personagem cartoon.
- **Assinatura:** a carroceria vira vidro (raio-x) e revela a peça explicada; mecanismo modelado em código com geometria real.
- Indicações técnicas com linha fina e texto pequeno (SF Pro Medium). Números entram limpos.
- Carro do RX-7: prata (`#a9afb6`, metálico, verniz) e pneu sem letreiro colorido.
- Chão fosco (chão brilhante reflete a luz de trás como um clarão).

## Legenda
- **SF Pro Display Bold** (`remotion/public/rx7/SFProDisplay-Bold.otf`), branca, numa caixa preta translúcida (~60%) com cantos arredondados.
- 2–4 palavras por vez, a ~68% da altura. Entra com fade curto, sem pulo e sem cor de destaque.

## Identidade visual
- Fonte: SF Pro Display (Bold nos títulos e legenda, Medium nos rótulos).
- Cores: fundo quase preto `#07080B`; texto branco; destaque laranja de explosão `#FF5A36` (uma palavra por título);
  linhas técnicas e contorno do raio-x azul frio `#7FB2FF`; rótulos pequenos cinza `#9AA3B2`.
- **Capa padrão (regra, a partir do longo do Gol):** fundo **bem vivo** e desfocado, um lugar de verdade (oficina, pista, rua), nunca preto liso.
  Duas cores fortes que contrastam (ex.: parede azul-petróleo e chão laranja queimado), e o carro destacado do chão.
  - Texto em 2 linhas, MAIÚSCULO e pesado: a 1ª branca, a 2ª maior e em laranja. De preferência uma pergunta que dá curiosidade.
  - Etiqueta branca pequena embaixo com uma frase que provoca (ex.: "Nasceu errado..."), sem dado técnico. Sem emoji.
  - Carro grande em raio-x mostrando a peça do vídeo, que pode ser aumentada pra ler no celular.
  - Referência (versão raio-x): `remotion/out/longo-gol/rascunhos/capa-raiox-16x9.png`, código `CapaGol2` com `cor2` em `remotion/src/longogol/Capa.tsx`. Conferir sempre em ~310 px de largura.
  - Nome dos arquivos simples, sem "v2" nem "cor": `<video>-16x9.png` (longo), `<video>-9x16.png` (Short) e `<video>-3x4.png`. Versões antigas vão pra `rascunhos/`.

## Som
- **Sem música de fundo** (o tema-canal saiu). Nunca trilha sintetizada por código e nunca silêncio total por baixo da voz.
- **Cama:** a marcha lenta do próprio carro, abafada e bem baixa (~−24 dB da voz), por baixo de toda a explicação.
- **Sons mecânicos discretos nas animações**, a −18 dB da voz: clique quando uma peça ou rótulo encaixa, whoosh bem leve quando a
  carroceria vira vidro, metal girando quando o mecanismo trabalha.
- **Drone de ambiente** (opcional, só se precisar preencher): uma nota longa e grave, sem batida e sem melodia, quase imperceptível.
  O dono escolhe a faixa na Biblioteca de áudio do YouTube; até lá, sem drone.
- **O ronco final é o grande momento:** sobe quando a voz acaba e corta seco no pico. A partida do motor na revelação também é conteúdo.
- Média final −17 dB, pico −1,5 dB. Mixagem de referência: `remotion/tools/som_911.mjs` (gera `public/p911/mix.wav`, fora do Git).

## Entrega
- Descrição no chat, separada em: título do Shorts, descrição do Shorts, descrição do TikTok. O comentário fixado repete o CTA ("Qual carro você quer ver por aqui?").
- **Título dos vídeos longos (regra):** curto, com 1 ou 2 palavras em MAIÚSCULO pra dar contraste, **sem emoji** (emoji só no título do Shorts).
  Formato preferido: "NOME: explicação curta". Exemplo: "GOL: o ERRO que virou o carro do BRASIL". Não repetir a frase da capa.
- Dar crédito do modelo 3D na descrição quando a licença pedir (CC BY).
- **Pasta `remotion/out/`: uma pasta por vídeo**, com o mesmo nome da pasta em `nicho-carros/`. Na raiz dela fica só o vídeo final (e capas);
  pedaços em `partes/`, testes e versões antigas em `rascunhos/`. Nada solto em `out/`.
- Commit e push no branch de trabalho; `*.mp4` não vai pro Git.
