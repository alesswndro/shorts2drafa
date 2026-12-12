# LIVE — "Passe de Entrada da Cidade" (City Entry Pass)

## Conceito (1 frase)
Tem uma fila na entrada **Nessa Cidade**. Cada pessoa que comenta vira um boneco na fila, diz o que quer ser na cidade, e o **guarda do portão** decide se entra ou não — com as leis absurdas da cidade (as mesmas dos nossos vídeos).

Por que funciona: o viewer **se vê na tela** (nick em cima do boneco) segundos depois de comentar. Isso prende e faz comentar de novo. O presente rosa vira o **"passe fura-fila"**, que é a monetização.

---

## Cena (fixa, montada por script no Roblox Studio)
```
 [ placa gigante: "NESSA CIDADE" ]           ← fundo: a cidade (casas, poste, salão da Cida)
 ======= PORTÃO (abre/fecha) =======
        [cabine do guarda]  [carimbo APROVADO / NEGADO]
   ↑
   fila em zigue-zague com grade (até ~12 bonecos visíveis)
   ↑
 ponto de chegada (bonecos surgem aqui)
 lado esquerdo: "XADREZ DA CIDADE" (cerca onde vão os negados)
```
- Formato **vertical 9:16** (celular em pé). Câmera principal: 3/4 de cima mostrando fila + portão.
- **Câmera segue o boneco da vez**: quando chega no guarda, dá um close de 4 s no rosto (nick + reação), depois volta pro plano geral.
- Placar fixo na tela: `NA FILA: 8` · `ENTRARAM HOJE: 143` · `NO XADREZ: 37` · `TOP PASSE ROSA: @fulano`.

## Loop principal (por pessoa, ~15–20 s)
1. **Chegou** — viewer comenta → boneco surge no fim da fila com o nick em cima e balão: *"quero ser {o que ele escreveu}"*.
2. **Fila andando** — os bonecos andam um passo a cada atendimento (sempre tem movimento na tela).
3. **No guarda** — close. Guarda pergunta: *"Vai fazer o que na cidade?"* → boneco troca de roupa pro que pediu (ver tabela de profissões).
4. **Veredito** — carimbo gigante na tela:
   - **APROVADO** (≈70%) → portão abre, confete, boneco entra na cidade e fica andando lá no fundo (a cidade vai lotando ao longo da live = sensação de progresso).
   - **NEGADO** (≈30%) → motivo absurdo aparece em letreiro (lista abaixo), boneco é levado pro **xadrez**.
5. Próximo.

Se ninguém comentar por 20 s → entram **bonecos NPC** com pedidos prontos (a tela nunca fica parada; live parada = TikTok derruba o alcance).

## Interações do chat

| Ação do viewer | O que acontece |
|---|---|
| Qualquer comentário | Entra na fila. Se tiver texto tipo "quero ser X" / "X", usa X como profissão. Sem texto válido → "morador". |
| Comentar de novo já estando na fila | Balão com o comentário em cima do boneco dele (não duplica). |
| **Presente rosa (1 moeda)** | **PASSE ROSA FURA-FILA**: cartão rosa gigante gira na tela com o nick, boneco teleporta pro começo da fila, guarda bate continência. Aprovado garantido. |
| Presente médio (~30 moedas) | Entra **de moto** (moto do motoboy dos vídeos), empinando, por cima da fila. |
| Presente grande (100+ moedas) | **Desfile**: carro de som, confete, todo mundo da fila vira pra olhar, nick no letreiro da cidade por 1 min. |
| Curtidas (a cada 1.000) | **"Portão liberado"**: 10 s em que todo mundo da fila entra direto, sem guarda. |
| Seguir | Carimbo "MORADOR OFICIAL" no boneco (estrelinha dourada no nick). |
| Compartilhar | Boneco ganha óculos escuros (igual ao "menos eu"). |

> Os nomes dos presentes mudam no TikTok; o programa usa **faixas de valor em moedas**, não o nome.

## Tabela de profissões (palavra-chave → roupa/acessório)
policial (azul + quepe) · médico/médica (jaleco branco) · bombeiro (vermelho + capacete) · motoboy (jaqueta vermelha + capacete + baú de pizza) · cabeleireira (vestido rosa + tesoura) · jogador (camisa 10 amarela) · youtuber/tiktoker (moletom + câmera na mão) · professor (social + régua) · pedreiro (regata + capacete amarelo) · cantor/funkeiro (corrente dourada + microfone) · presidente/prefeito (terno + faixa) · mendigo/vagabundo (roupa rasgada, guarda NEGA sempre) · rico/milionário (terno dourado, guarda pede o passe rosa) · **qualquer outra coisa** → morador com placa escrito o que pediu (até 16 letras, filtrado).

## Motivos de NEGADO (letreiro, sorteado)
1. Falou "só mais cinco minutinhos" na fila.
2. Tá com cara de quem não devolve pote.
3. Visualizou a mãe no zap e não respondeu.
4. Tentou entrar com caixa de som no último volume.
5. Deve dinheiro pro Marcão.
6. Não sabe estacionar o Uno.
7. Chegou atrasado (de novo).
8. Mandou áudio de 7 minutos no grupo da família.
9. Comeu a última coxinha.
10. Usou chinelo de dedo com meia.
11. Disse "eu pago amanhã".
12. Pediu Wi-Fi antes de dar bom dia.
13. É torcedor do time errado.
14. Riu do guarda.
15. Nome muito parecido com o do Jefferson.
16. Já foi preso por roubar a vez na fila do pão.
17. Tentou subornar o guarda com bala de menta.
18. Passaporte é um print.
19. Respondeu "kkk" sem achar graça.
20. Não seguiu a página (brincadeira — aprovado!) ← vira APROVADO no último segundo.

## Falas do guarda (texto + voz curta, pré-gravadas)
- Chegada: "Próximo!" · "Documento." · "Vai fazer o que na cidade?" · "Hmm…" (suspense, 1,5 s antes do carimbo).
- Aprovado: "Pode passar." · "Bem-vindo à cidade." · "Não arruma confusão, hein."
- Negado: "Pro xadrez." · "Nem a pau." · "Volta daqui cinco anos."
- Passe rosa: "Passe rosa?! Abre caminho, abre caminho!"
- Ninguém comentando: "Cadê o povo? Comenta aí pra entrar na cidade!"

> Voz: 15–20 frases geradas uma vez (ElevenLabs) e tocadas pelo Roblox. Nada de voz ao vivo obrigatória — você pode só ficar de fundo e falar quando quiser.

## Eventos fixos (prendem quem está assistindo)
- **A cada 10 min — BLITZ**: sirene, guarda revista a cidade inteira e manda 3 aleatórios pro xadrez. Quem estiver no xadrez pode ser solto com qualquer presente.
- **A cada 15 min — HORA DO PASSE ROSA**: por 60 s, passe rosa vale em dobro (entra o viewer + leva um amigo do xadrez).
- **A cada 30 min — CONGELAMENTO**: alguém da cidade fala "só mais cinco minutinhos" e congela (puxa o vídeo do canal).
- Fim da live: "fechamento do portão" — ranking de quem mais mandou passe rosa e quem ficou mais tempo no xadrez.

## Abertura da live (primeiros 60 s)
1. Cidade vazia, portão fechado, letreiro: **"COMENTA PRA ENTRAR NA CIDADE"**.
2. Guarda: "A fila tá aberta. Comenta o que você quer ser."
3. 3 NPCs já entram pra mostrar como funciona (um aprovado, um negado, um de passe rosa).
4. A partir daí só chat.

## Texto fixo da live (título / tela)
- Título: **"ENTRA NA CIDADE SE CONSEGUIR 🚧 comenta o que você quer ser"**
- Barra inferior: `comenta = entra na fila · 🌹 rosa = passe fura-fila · 1.000 curtidas = portão liberado`

---

## Parte técnica (resumo — o código vem depois)
```
TikTok LIVE ──(chat, presentes, curtidas)──► programa no PC (Node.js)
                                               │  fila + filtro de palavrão + profissão
                                               ▼
                                   servidor local http://localhost:8787/eventos
                                               ▲
          Roblox Studio (Play) ──HttpService GET a cada 1 s──┘
             └─ scripts Luau montam a cena, criam os bonecos, guarda, câmera, placar
OBS captura a janela do Studio (9:16) ──► TikTok LIVE Studio / transmissão
```
- Roda tudo **no seu PC**, dentro do Roblox Studio em modo Play — não precisa publicar jogo nem servidor na nuvem (no Studio o HttpService consegue falar com o `localhost`).
- Leitura do chat: biblioteca não-oficial **TikTok-Live-Connector** (Node). Ver riscos abaixo.
- Bonecos: rig R6 padrão do Studio com as roupas que a gente desenha (cores + peças montadas por script). Sem logo do Roblox na tela.

### Ordem de construção
1. Cena + fila + guarda + carimbo funcionando com **eventos falsos** (botão no PC que simula comentário/presente).
2. Programa Node lendo o chat de uma live real (teste numa live sua de 5 min, privada/sem divulgar).
3. Ligar os dois, ajustar tempos.
4. Voz do guarda, sons, eventos fixos.
5. Live de teste curta → live de verdade.

---

## Opinião sincera (riscos)
- **Precisa de LIVE liberada no TikTok** (em geral 1.000 seguidores e 18+ pra receber presente). Se a conta ainda não tem, a live espera — por isso faz sentido manter os shorts primeiro, como combinado.
- **A leitura do chat não é oficial.** A biblioteca funciona e é muito usada por lives interativas, mas o TikTok pode mudar algo e quebrar de um dia pro outro. Tem que ter plano B: modo "NPC automático" pra live não morrer se o chat parar de chegar.
- **TikTok limita live "sem pessoa"**. Live 100% automatizada às vezes recebe menos alcance ou aviso de "conteúdo não original". Ajuda muito você aparecer num cantinho com microfone ou pelo menos falar de vez em quando.
- **PC precisa aguentar** Studio + OBS + Node juntos por horas. Num PC fraco, deixa a cidade mais simples (menos bonecos andando no fundo, limite de ~40).
- Sem esses cuidados é uma ideia boa: formato "fila interativa" já provou que segura gente em live, e a nossa tem o diferencial das leis da cidade que já aparecem nos vídeos (um puxa o outro).
