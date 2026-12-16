# Nicho novo: "Nessa cidade..." (anotado em 2026-12-02 — começar no próximo dia)

## O que o usuário quer
- Formato de gancho "Nessa cidade, <regra absurda>..." e uma situação engraçada que nasce dela.
  Referência que ele viu: uma cidade onde todo mundo escutava reggae, mas a cada ano mudava (NÃO copiar — só o formato).
- Mesmo estilo de desenho do Rafa, porém **mais refinado**: "menos paint", menos quadrados duros,
  mais desenhado e bonitinho.
- Roteiros novos.

## Notas iniciais (Claude)
- Formato forte pra viralizar: premissa absurda nos 2 primeiros segundos; episódio fechado (sem depender de série).
- Risco: formato saturado → premissas 100% originais + virada final que paga a regra absurda.
- Estrutura provável: regra absurda → consequência lógica → escalada (2–3 degraus) → personagem que quebra a regra → virada/punchline.
- Visual (Remotion): formas mais orgânicas (curvas em vez de retângulos), sombra/luz suave (gradientes), linha com peso variado,
  texturas leves, paleta coesa por cidade. Reaproveitar: `scene.tsx` (câmera viva, punch, flash), `align.py`, `sound.py`, fluxo de capas.
- Precisa de skill própria (não é o Rafa). Perguntas pro usuário: voz (Sandro de novo?), duração alvo, se tem voto/CTA, nome do perfil.

## Atualização 2026-12-07 (direção do usuário)
- Tema bem brasileiro, cenário de favela/quebrada, sátira, linguagem bem informal/coloquial, "fugir da norma".
- Palavrão na legenda permitido (recomendação Claude: asterisco na legenda + bipe na voz, por alcance).
- Tem que ser diferente do tema da referência (reggae): TikTok e Shorts punem conteúdo repetitivo/reaproveitado.
- Prender o espectador com alguma brincadeira/gag recorrente.
- Regra Claude: a piada é com a situação ou com quem manda (prefeito, operadora, fiscal), nunca com o morador;
  nada de crime/tráfico/pobreza como piada.
- Ideias propostas: (1) internet só pega na laje do Seu Jorge ⭐ (2) a mãe que sabe de tudo antes ⭐
  (3) todo mundo acha que sabe consertar tudo (4) água com horário marcado (5) carro do ovo manda mais que o prefeito.
- Pendente: vídeo de referência do usuário; voz (sugestão: voz nova mais "quebrada"); decisão do palavrão.

## Regra de formato (usuário, 2026-12-07)
- Sair da "história de superação": tom de comédia/sátira.
- Cada história: 1 vídeo, ou NO MÁXIMO 3 partes. Depois muda de tema/personagens.
- Variar bastante (lição do Rafa: 11 partes ficaram monótonas e o engajamento caiu).

## Ideia nova do usuário (2026-12-07): JETTA ⭐⭐
- "Jetão Bengador": cultura/meme do dono de Jetta no Brasil (acha que anda mais que Ferrari).
- Formatos: apresentação do dono; tutorial zoeiro "como preparar teu Jetta" (kit turbo / "kit padaria"); Jetta vs Ferrari.
- Linguagem bem coloquial.
- Cuidados (Claude): sedã genérico desenhado, SEM logo VW (nome só na fala/adesivo zoeiro); não glorificar racha
  real — piada é o dono se achar piloto (ex.: "vence" uma vó de Biz).
- "Kit padaria" (confirmado pelo usuário): turbo/remap Stage 1 ou Stage 2 — a preparação que todo dono de Jetta faz.
- Ordem sugerida pra testar: 1º Jetão Bengador → depois laje do Wi-Fi ou mãe que sabe tudo.

## Regras confirmadas (usuário, 2026-12-07)
- Nome: "Jetão BENGADOR" (com B, de propósito).
- Palavrão: por extenso no texto de geração da voz (sem asterisco, sem bipe); asterisco só na legenda do vídeo.
- Palavrão/fala de explicação ganha tag de tom no texto da voz, ex.: `[matter-of-factly] Claro que não, porra.`

## Vozes candidatas (busca ElevenLabs, 2026-12-07) — pt-BR, masculinas, mais informais
- Nikolas - Animation - Narrative `qFUlzR6oDn8rdvk5O5jr` — "narrador enérgico, com humor, emoção e gírias" ⭐
- Gabriel `BECjFqjKpX1jVslC0trK` — "cara comum, amigo te contando uma história" ⭐
- Phelipe Carioca `2byBiDoEvuGv4BzlAZDe` — informal, carioca, calmo
- Lucas - Social Media `7lu3ze7orhWaNeSPowWx` — jovem, redes sociais
- Dagozin! `3gem3OI2VZ4v8d4ra5sM` — jovem, mineiro/norte de MG, casual
- (personagem) Sergio Funny `RGbeQtiShYRDVCrd9b9w` — velho rabugento e engraçado (bom pra vizinha/vô/fiscal)
- Plano B: criar voz sob medida no ElevenLabs (Voice Design) com descrição "mano de quebrada".

## Voz escolhida (usuário, 2026-12-07)
- Narrador: **Gabriel** `BECjFqjKpX1jVslC0trK` (eleven_v4) · stability 0.45 · similarity 0.75 (testar 0.40 se ficar sem graça). O usuário gera a voz no ElevenLabs e manda os takes.
- Segundo personagem: Claude AVISA quando o roteiro precisar de outra voz (ex.: Sergio Funny `RGbeQtiShYRDVCrd9b9w`
  pra velho rabugento), dizendo quais falas são de quem, em blocos separados.

## Jetão Bengador p1 — produzido (2026-12-07)
- Visual novo (refinado): `remotion/src/components/carros.tsx` — NightStreet (céu degradê, lua com brilho, morro com
  casinhas e janelas acesas, varal de luzes, poste com halo, vinheta), Sedan estilo **Jetta GLI** sem logo (vermelho,
  teto preto, rodas pretas c/ pinça vermelha, LED fino, rebaixado entra no para-lama), SportsCar amarelo genérico,
  Hatch, SpeedBump bravo, TrafficLight, Padaria, Turbo, ZapPhone (WhatsApp), NameTag, Orcamento, Shadow.
- Personagens novos em Person.tsx: `Cleiton` (aba reta, óculos espelhado, corrente; props shades/chain/wink),
  `Vizinha` (bobes).
- Projeto: `remotion/src/jetao1/` · áudio `public/jetao1/` (voz Gabriel s45/sim75, take único).
- SFX novos em sound.py: `rev` (ronco), `backfire` (estalo), `siren`.
- Descrição/hashtags: `jetao/descricao-p1.md` (hashtags do nicho, não as do Rafa).

## Feedback do usuário no Jettão p1 (2026-12-07) — REGRAS DO NICHO (valem sempre)
- **Nome: "JETTÃO" com dois T** (Jettão Bengador). Na voz pode ficar como está; na escrita sempre "Jettão".
- **Estilo próprio, diferente do canal do Rafa**: o visual "bean/Oswald" está em muitos canais → risco de conteúdo
  repetitivo. Traço mais refinado e identidade única, sem ficar feio. Inclui fonte e legenda diferentes.
- **Cenário coerente**: nada flutuando — prédio/loja assenta na calçada (base no chão), objetos com chão embaixo.
- **Adesivo do carro**: discreto, fonte diferente do título, **branco**, bem pequeno, sem passar do limite do vidro/carro.
- **Legenda**: fonte e estilo diferentes dos do Rafa.

## Identidade visual do nicho — APROVADA pelo usuário (2026-12-07), padrão do canal
- Fontes: Lilita One (títulos/legenda) + Permanent Marker (detalhes à mão: adesivos, placas). Nada de Oswald.
- Legenda: branca, contorno preto grosso, sombra sólida colorida deslocada (magenta/ciano), leve inclinação.
- Personagens/carros com contorno branco de "adesivo" + sombra dura (figurinha recortada).
- Textura: retícula (halftone) nos fundos + granulado leve global.
- Fundos de impacto: listras diagonais + retícula (não os raios de sol do Rafa).

### Implementação do estilo (remotion/src/components/estilo2.tsx)
- `F2` (Lilita One) e `MARKER` (Permanent Marker); paleta `P2` (magenta #FF3D8B, ciano #2EE6E6, amarelo #FFD23F).
- `makeCaptions2` / `Caption2`: legenda em caixa alta, palavra a palavra, contorno preto 14px, sombra sólida
  alternando magenta/ciano, inclinação ±2°.
- `stickerFx()` / `Sticker`: contorno branco 5px + sombra dura (aplicado em todo ator via `At` local).
  Objetos com sombra semitransparente interna ganham "anel" branco → não usar sombra interna em ator com sticker.
- `Grain`: retícula 14px + granulado (feTurbulence) por cima de tudo. `PopBG`: listras diagonais + retícula.
- `NameTag2` (etiqueta com fita), `Big2`, `Poll2` (chamada final).
- Adesivo do carro: `Sedan sticker="Jettão Bengador"` em Permanent Marker branco, textLength 92 dentro do vidro traseiro.
- Cenário: loja/padaria com a base em y≈1258 (topo da calçada) — nunca flutuando.

## Sons reais (usuário, 2026-12-07)
- O usuário prefere conseguir ele mesmo áudios reais. **Sempre que um som ficaria melhor real do que sintetizado
  (motor, buzina, sirene, ambiente, voz de multidão...), PEDIR ao usuário** dizendo exatamente quais trechos.
- `remotion/public/sons/gli-motor.wav` (sons do Jetta GLI enviados pelo usuário). Trechos:
  0–3,8 acelerada parado · 3,9–11,8 acelerada com estalos/pipoco · 12–15 marcha lenta · 15,3–19 arrancada forte ·
  23,5–29,6 acelerada c/ estalo/turbo · 30–32,5 acelerada · 33–39 desacelerando.
- `sound.py` aceita `samples: [t, caminho, pico, início, duração]` (corta trecho do arquivo com fade).
- Regra (usuário): som real do carro **só nas ações** (apresentação, arrancada, quebra-molas, acelerada) — nunca
  enquanto o narrador explica algo. Som acaba quando a ação acaba (carro parou = som para) e **sempre com fade out**.
  `samples` aceita 6º valor = fade out em segundos.

## REGRA DE FORMATO (usuário, 2026-12-08) — substitui a de "máx. 3 partes"
- **Só vídeos únicos.** Nada de "parte 1/2", nada de continuação, nada de cliffhanger que dependa do próximo vídeo.
- Cada vídeo começa e termina sozinho e fecha com uma pergunta pros comentários:
  "Comenta aí: ...", "Conhece alguém assim?", "Marca o ... da tua rua".
- O Jettão p2 (rifa/vizinha) fica arquivado; se for usado, reescrever como vídeo único independente.

## Visual 2.5D — APROVADO (2026-12-08) — PADRÃO DO CANAL a partir do Uno da Firma
- Mantém a identidade estilo2 (figurinha, legenda Lilita, halftone/grão).
- Volume: degradê nos carros, reflexo no vidro, ferrugem, sombra de contato suave FORA do sticker; `shade` no Person (cel shading).
- Câmera de foco (`Cam`/`DOF`/`Vignette` em `components/uno.tsx`): quando a narração cita algo (arame, escada, pedreiros, placa de venda, corda), a câmera aproxima nesse ponto, o fundo desfoca proporcional ao zoom e a borda escurece.
- REGRA: todo vídeo usa a câmera de foco — cada coisa específica que a narração cita ganha aproximação/mudança de ponto de câmera (usuário: "perfeito, a gente continua assim").
- Desenho sempre refinado com volume (degradê, reflexo, sombra/luz), sem perder o estilo figurinha.
- Sons do Uno foram sintetizados (sem áudio real de motor 1.0 / atolamento).

## Segunda voz (personagem)
- Dona Neide: Lucinda `fs3nd19KF2GO2hLTzkBm`, eleven_v4, stability 0.35, similarity 0.75.
- Usuário gera narrador e personagem em arquivos separados (personagem: um arquivo, uma fala por linha).
- `remotion/tools/mix_voices.py` insere as falas após palavras do narrador e gera voz.wav + align.json (spk n/c).
- Fala de personagem tem filtro leve de "áudio de celular", legenda com sombra ciano, boca mexe (`mouthOpen`).

## ESTRATÉGIA NOVA (2026-12-11) — decisão do usuário
- Fase 1 (crescer audiência): vídeos CURTOS 15–30 s, com loop, buscando retenção >100%.
- Fase 2 (monetizar): passar pra ~1 min quando tiver audiência. Transição gradual (30→40→50→60 s), mesmos personagens/formato.
- Visual novo: 3D com bonecos de blocos (three.js no Remotion). NÃO copiar o avatar do Roblox (cabeça redonda, carinha sorrindo, nome/logo): corpo de blocos genérico + rosto próprio animável.
- Roteiro novo: começa no meio da ação, diálogo entre personagens (cada um com voz), 2–3 escaladas rápidas, cortes a cada 1–2 s, final emenda no começo. Pergunta de comentário só na legenda/descrição.

## REGRA DO PRIMEIRO FRAME (usuário, 2026-12-14) — vale pra todo vídeo do nicho
- O 1º frame de todo vídeo segue o MESMO estilo (identidade do canal).
- Padrão escolhido: **plano aberto da cidade, mesma câmera, com a placa da prefeitura no centro-esquerda mostrando a regra do episódio**
  (`cc(0, [-2, 1.5, -4], 22, 34, 26, 50)` + `<Cidade placa="AVISO: ..."/>`). Céu azul, rua, casas — sempre igual; só o texto da placa muda.
- Depois do 1º frame: empurra a câmera na placa enquanto o narrador fala "Nessa cidade, ...", e corta pra história.
- "Cinco minutinhos" e "Tô chegando" já começam assim.
- Estrutura: não repetir "regra → 3 exemplos → protagonista" 3 vezes seguidas. O 3º vídeo (Wi-Fi da laje) é cena única com diálogo e virada.

## REGRA DOS 2 PRIMEIROS SEGUNDOS (usuário, 2026-12-15) — A MAIS IMPORTANTE DE TODAS
- O 1º e o 2º segundo decidem se a pessoa fica ou passa no feed. Tudo no vídeo vem depois disso.
- O 1º quadro é PADRONIZADO: ou a placa da cidade, ou uma pessoa ocupando a tela inteira. Nada de abrir em plano genérico.
- Tem que gerar interesse desde o frame 0, não só depois do push-in.
- Checklist (rodar em TODO vídeo antes de entregar: extrair os frames de 0 s, 0,5 s, 1 s e 2 s e olhar no tamanho de celular):
  1. No frame 0 o texto da placa já é LEGÍVEL no celular (placa grande na tela, não um ponto no plano aberto).
  2. Legenda "NESSA CIDADE," na tela desde o frame 0, junto com a voz.
  3. Até 1 s a premissa absurda já está dita ou escrita (o gancho).
  4. Movimento desde o frame 0 (câmera já andando), nada parado.
- Diagnóstico honesto dos vídeos até o Aos 18: o padrão (plano aberto da cidade com a placa) começa com a placa pequena e ilegível
  no celular; só fica legível perto de 1 s, e a legenda só aparece em ~0,5 s. Ou seja, o 1º segundo foi desperdiçado.
  A partir do próximo vídeo: abrir JÁ perto da placa (enquadramento do ~1 s atual) e fazer o movimento a partir daí.
- PADRÃO NOVO (implementado no Aos 18, usar em todos): câmera `cc(0, [-3.2, 3.15, -3.5], 22, 9, 10.2)` → `cc(t(2), [-3.2, 3.2, -3.5], 15, 8, 8.6)` → `cc(fim, [-3.2, 3.3, -3.5], 8, 6, 7.2)`
  e legenda 1 já inteira no frame 0: `makeCaptions2(W.map((w, i) => (i === 0 ? {...w, start: -0.5} : w)), ...)`.
- **CORREÇÃO (2026-12-16, com dados do YouTube Studio): a placa sozinha NÃO segura. A REGRA TEM QUE ACONTECER NA TELA ATÉ 2 s.**
  - Dados: Tô chegando 27k views, **79,5% ficaram** | Juro 1,6k, 61,4% | outro Short 2,2k, 68,7%. Acima de ~75% o YouTube libera mais views; abaixo de ~70% morre em horas.
  - Frame a frame: o Juro (clone de roteiro e visual do Tô chegando) só ficava na placa até 3 s e o 1º raio vinha em ~5 s.
    O Tô chegando, em **1,5 s**, já mostra uma figurante falando "TÔ CHEGANDO!" (balão) e, em **2 s**, POOF + carimbo "CHEGOU!".
    A placa dele nem estava legível no frame 0. Quem segurou foi a DEMONSTRAÇÃO.
  - PADRÃO (implementado no Achar, constantes `OP_CUT = 28, OP_BUB = 32, OP_POP = 60`):
    1. 0–0,9 s: placa de perto + legenda "NESSA CIDADE,".
    2. 0,93 s: corte pra figurante (mãe/pessoa qualquer + vítima do lado) em plano médio.
    3. 1,07 s: **balão com a frase** (o visual ADIANTA a narração; não precisa regravar).
    4. 2,0 s: **POOF + Flash + carimbo** com a consequência (ACHOU!/CHEGOU!/ESFRIOU!), com SFX pop (balão) e poof+ding (consequência).
  - Teste em andamento: Casaco (abertura antiga, só a placa) × Achar (abertura nova). Comparar o "ficaram assistindo" nas primeiras 24 h.

## REGRA DO LOOP (usuário, 2026-12-16)
- O vídeo termina em **"…Eu explico."** e corta seco, sem falar "Nessa cidade—" no final. O loop recomeça com o "Nessa cidade," do início,
  então falar 2 vezes vira gagueira na emenda. Cortar no intervalo entre "explico." e "Nessa" (fade de 20 ms no áudio).
- Nos próximos roteiros, nem gravar o "Nessa cidade—" final.

## REGRA DE PUBLICAÇÃO (usuário, 2026-12-14)
- Todo vídeo sai com **YouTube** (título ≤ 100 caracteres com #shorts + descrição) **e TikTok** (legenda curta + hashtags), no `descricao.md` da pasta do episódio.

## Resultado (dez/2026): "Só mais cinco minutinhos" é o melhor até agora
- YouTube: ~5 mil views e subindo (os outros ficavam em ~1,2 mil). TikTok: ~3,1 mil e subindo.
- O que ele tem que os outros não têm:
  1. frase que TODO MUNDO fala todo dia, levada ao pé da letra;
  2. consequência ABSURDA e gigante (5 minutos viram 5 anos);
  3. escalada visual (barba crescendo, calendário girando);
  4. o protagonista é a vítima: o público se vê nele.
- Regra: priorizar roteiros com frase universal + consequência exagerada que escala na tela.

## REGRA DA IDENTIFICAÇÃO (usuário, 2026-12-16)
- O tema tem que ser algo que a pessoa VIVEU e se reconhece ("isso sou eu / isso é minha mãe"). É isso que faz compartilhar e marcar amigo.
- Confirma o que deu certo: "Só mais cinco minutinhos" (todo mundo fala) e "Tô chegando" (todo mundo mente) > "Aos 18" (regra inventada, ninguém viveu).
- Teste antes de produzir: a pessoa consegue marcar alguém nos comentários dizendo "é você"? Se não, o tema é fraco.
- Identificação sozinha não basta: precisa da consequência absurda levada ao pé da letra + escalada + protagonista vítima (fórmula do Cinco).
- A série "Nessa cidade, aos X anos..." só funciona se a permissão for algo real da vida (ex.: a primeira vez que a mãe deixa ir sozinho na padaria), não um poder inventado.
