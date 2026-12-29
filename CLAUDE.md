# Cat

Amigo virtual de mesa e protetor de tela: um gatinho dorme numa almofada, na
janela de um trem, enquanto a paisagem passa. Irmão mais calmo do Fox. Roda o dia
todo num Samsung Galaxy A15, em pé, instalado pelo Chrome. Publicado pelo GitHub
Pages (https://denispacheco-prog.github.io/cat/).

- `luz.js`: cores da hora do dia (céu, luz, brilho, estrelas, sol e lua).
- `gatos.js`: as pelagens, as partes do gato, as ações de sono e as reações de carinho.
- `cenas.js`: as paisagens, em camadas que se repetem num período fixo.
- `viagens.js`: as paisagens de viagem (ipês, rio, aurora, lavandas, vilarejo, nuvens,
  lua, chuva), com as mesmas ferramentas do `cenas.js`. Os gatos "visitam" os lugares.
- `passeios.js`: mais oito lugares (Lençóis, Pantanal, araucárias, cerejeiras, balões,
  ladeiras de Minas, gelo, outono). A camada da frente só desenha o que está na
  janela (`perto`, `chao`); bicho no chão precisa de altura (`monte`) para aparecer
  por cima dos gatos.
- `app.js`: medidas, hora, troca de paisagem, quadro a quadro, relógio, bateria, gestos.

## Regras

- **Os gatos da casa.** O app mostra só os três gatos do dono, que já morreram:
  Jon Snow (tigrado com branco), Elizabeth (preta) e Oliver (branco e preto, bem
  gordinho) (pelagens com `casa: true` no `gatos.js`, desenhadas a partir das fotos). Eles
  se revezam a cada 10 min (`TURNO`), sozinhos ou juntos (`TURMAS` no `gatos.js`:
  Oliver com a cabeça nas costas da Elizabeth, e o Jon Snow aninhado na barriga do
  Oliver, como ele gostava de dormir) e as paisagens a cada 15 min (`BLOCO`). As
  outras 8 pelagens ficam no código só para teste (`&gato=`). Capriche e seja fiel
  a eles em cada mudança.
- **Simples.** Sem menu, roupas, objetos no quarto, jogos, agenda ou frases. A
  variedade vem das pelagens e das paisagens; o detalhe vai para o gato e a luz.
- **Sem conexão com o mundo.** Só a hora e a bateria do aparelho. Nada de clima,
  notícias ou dados da internet.
- O gato só faz coisas de gatinho dormindo. O carinho nunca o acorda.
- Silencioso (sem som nem vibração), textos em português do Brasil, HTML/CSS/JS
  puros sem build, caminhos relativos.
- Aparelho ligado o dia todo: camadas de trás são pintadas só quando a luz muda;
  a cada quadro só a camada da frente e o gato. 30 quadros por segundo no máximo.
  Tela AMOLED: tudo se desloca uns pixels a cada 4 min e escurece de madrugada.
- **Loop sem emenda:** tudo numa camada se repete no período dela (posições e
  ondulações com número inteiro de voltas no período).
- O projeto é editado em mais de uma máquina: `git pull` antes de mexer.
- Prints e "pode" do dono antes de publicar. Pergunte antes de cada commit e push.
  Um commit em português por etapa. **Aumente `CACHE` no `sw.js` a cada publicação.**

## Teste

`?debug` mostra medidas e quadros por segundo. Parâmetros: `&hora=HH:MM`,
`&cena=cidade|campo|litoral|montanhas|mar|planeta|ipes|rio|aurora|lavanda|vilarejo|nuvens|lua|chuva`,
`&gato=jon|elizabeth|oliver|oliver%2Belizabeth|oliver%2Bjon` (ou laranja, preto, cinza, branco, siames, tricolor, frajola, malhado),
`&acao=orelha|balancar|curvar|olhar|sonhar|suspiro|bocejo|escutar|esticar|aconchegar|ajeitar|cabeca|queixo|costas|pata`,
`&pose=nome:0.5` (congela o gato no meio de uma ação, para prints),
`&carinhos` (abre a barra), `&bateria=NN`, `&rapido=N` (acelera a paisagem).

Gestos: deslizar na janela troca a paisagem; deslizar no gato chama o próximo
gato da casa (vale até a próxima troca); esfregar o gato é carinho; o botão da pata abre os quatro
carinhos (cabeça, queixo, costas, pata).
