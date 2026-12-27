// Motor de narração da Taverna Sem Fim: textos próprios + regras. Nenhuma IA é chamada.
// Marcadores nos textos: {o:x} {O:x} {de:x} {em:x} {a:x} {por:x}, com x = ini, npc, lug, vil, tes.

const ORIGENS = {
  rua: { n: 'Cria da rua', a: 'Agi', t: 'Você cresceu sem teto certo e aprendeu cedo a ler saídas antes de ler rostos.' },
  soldo: { n: 'Veterania de guerra', a: 'For', t: 'Você serviu numa guerra que ninguém comemora, e o corpo ainda acorda antes do perigo.' },
  livros: { n: 'Aprendiz de arquivo', a: 'Men', t: 'Você passou anos copiando documentos dos outros, até um deles citar o seu nome.' },
  palco: { n: 'Vida de estrada', a: 'Pre', t: 'Você viveu de contar histórias em troca de jantar, e sabe quando uma plateia vai virar.' },
};

const MUNDOS = {
  valdoria: {
    nome: 'Coroa Partida', desc: 'Fantasia sombria. Um reino sem rei, onde três sinos tocam sozinhos.', cores: ['#0f5257', '#e8956f'], moeda: 'moedas', cura: 'frasco de erva-de-prata',
    clima: ['Chove fino, do tipo que não molha mas pesa.', 'A lua está baixa e cor de osso.', 'Um vento frio traz cheiro de fogueira apagada.', 'Os corvos calaram faz pouco tempo.'],
    lugares: [
      ['a Ponte dos Enforcados', 'Cordas velhas pendem das vigas, e alguém amarrou fitas novas em cada uma.'],
      ['o Bosque de Vidro', 'As folhas congelaram há sete invernos e tilintam quando você respira perto delas.'],
      ['a vila de Trespoços', 'Dois poços têm água. O terceiro foi coberto com uma porta de igreja.'],
      ['o Mosteiro Afundado', 'Só a torre aparece acima do lago, com uma vela acesa na janela mais alta.'],
      ['a Estrada do Sal', 'Carroças abandonadas formam fila, todas apontadas para o lado de onde você veio.'],
      ['o Salão sem Trono', 'Há um retângulo claro no chão, onde o trono ficou por trezentos anos.']],
    inimigos: [
      ['o cavaleiro oco', 'A armadura anda, e pela viseira aberta não se vê ninguém.'],
      ['a loba de cinza', 'Cada passo dela deixa no chão uma pegada que ainda fumega.'],
      ['o cobrador de ossos', 'Ele carrega uma balança e já separou um prato para você.'],
      ['a bruxa do junco', 'Ela sai da água sem fazer onda, costurando algo com cabelo.'],
      ['o bandido da fita vermelha', 'Ele sorri como quem já contou quantos amigos tem atrás das árvores.']],
    npcs: [
      ['a ferreira Dalva', 'Dalva martela uma espada que nunca fica pronta.', ['"Fiz a última coroa deste reino. Tinha uma rachadura. Avisei, e me pagaram para calar."', '"Meu martelo só esquenta quando alguém mente perto dele. Hoje está morno."']],
      ['o sineiro Anselmo', 'Anselmo usa cera nos ouvidos e responde lendo lábios.', ['"Os sinos tocam por quem ainda vai morrer. Ontem foram doze. Hoje, treze."', '"Eu cortei as cordas. Continuaram tocando. Aí entendi que nunca fui eu."']],
      ['a menina Iara do Poço', 'Iara joga pedras no terceiro poço e conta até ouvir a resposta.', ['"Lá embaixo tem outra vila. Eles também têm uma menina que joga pedras para cima."', '"O rei passou por aqui. Estava sem sombra e pediu a minha emprestada."']],
      ['o velho soldado Bento', 'Bento guarda um portão que já não tem muro.', ['"Minha ordem era ficar até trocarem a guarda. Faz trinta e um anos."', '"Eu vi quem levou o trono. Eram quatro, e nenhum deles fazia força."']]],
    tesouros: [['a adaga de lua', 'Agi'], ['o anel do último juiz', 'Pre'], ['a manopla de ferro frio', 'For'], ['o livro sem capa', 'Men'], ['a capa de corvo', 'Agi'], ['o selo real partido', 'Pre']],
    vil: ['a Regente de Cera', 'O rosto dela derrete devagar, e por baixo há outro rosto esperando a vez.'],
    perigos: [
      ['O chão cede e revela um poço cheio de sinos quebrados. Você fica pendendo da beira.', ['Subir no braço', 'For', 'Seus dedos encontram uma raiz, e você sai do buraco com terra até nos dentes.', 'A raiz arrebenta. Os sinos amortecem a queda, mas cobram em cortes.'], ['Balançar até a escada', 'Agi', 'Você pega impulso e alcança os degraus antes de a beira desabar.', 'O degrau era podre. Você desce mais rápido do que queria.']],
      ['Uma névoa prateada cobre o caminho, e dela saem vozes com o seu nome.', ['Descobrir a voz falsa', 'Men', 'Uma delas erra um detalhe da sua infância. Você segue na direção contrária e sai.', 'Todas acertam tudo. Você anda em círculos até o frio entrar nos ossos.'], ['Ordenar silêncio', 'Pre', 'Sua voz racha a névoa ao meio, e as outras se calam, ofendidas.', 'Elas riem. A névoa entra pela sua boca aberta e queima.']]],
    dilema: ['Um desertor ferido pede abrigo. Atrás dele, três soldados perguntam se você viu alguém.', ['Esconder o desertor', 2, 'Você aponta para o lado errado sem piscar. Quando os soldados somem, o homem chora em silêncio e beija suas mãos.'], ['Entregar o desertor', -2, 'Você indica o arbusto. Os soldados pagam o combinado e não agradecem. O homem olha para você até sumir na curva.', 15]],
  },
  nevoa: {
    nome: 'Hotel Santa Úrsula', desc: 'Terror. Um hotel na serra que tem um andar a mais toda noite.', cores: ['#3a2338', '#c96a75'], moeda: 'fichas', cura: 'ampola de cânfora',
    clima: ['A luz do corredor pisca em um ritmo que parece código.', 'Alguém arrasta um móvel no andar de cima, que não existe.', 'A neblina encosta nas janelas como quem quer entrar.', 'O rádio toca baixinho uma valsa que falha sempre no mesmo compasso.'],
    lugares: [
      ['o saguão', 'As chaves de todos os quartos estão no quadro, exceto a do seu.'],
      ['o corredor do 7º andar', 'O carpete está úmido e morno, como se respirasse.'],
      ['a cozinha industrial', 'Quarenta pratos servidos, nenhum tocado, todos ainda quentes.'],
      ['a piscina coberta', 'A água está perfeitamente parada, mesmo quando você joga uma moeda.'],
      ['a lavanderia', 'As máquinas giram sem roupa, e do lado de dentro alguém escreveu no vidro.'],
      ['o elevador de serviço', 'O painel tem um botão a mais, sem número e gasto de tanto uso.']],
    inimigos: [
      ['a hóspede sem rosto', 'Ela inclina a cabeça lisa para você, como quem tenta lembrar.'],
      ['o camareiro torcido', 'Ele vem andando de costas e, mesmo assim, olha direto para você.'],
      ['a criança do ralo', 'Primeiro sai a mão, pequena demais. Depois sai o resto, comprido demais.'],
      ['o homem do espelho', 'Seu reflexo sai do vidro e não repete mais os seus gestos.'],
      ['a noiva do 7º andar', 'O véu chega antes dela, rastejando pelas paredes.']],
    npcs: [
      ['a recepcionista Celeste', 'Celeste carimba fichas de hóspedes sem levantar os olhos.', ['"O senhor ou a senhora já fez o check-out em 1962. Vou ter que cobrar a diferença."', '"Não suba depois das três. Não porque é perigoso. Porque eles ficam com ciúme."']],
      ['o zelador Olavo', 'Olavo leva um molho com mais chaves do que o hotel tem portas.', ['"Eu tranco o sétimo andar toda noite. De manhã, quem está trancado sou eu."', '"Se ouvir a minha voz sem ver a minha lanterna, não sou eu."']],
      ['a hóspede Marta', 'Marta está de malas prontas, sentada, há muito tempo.', ['"Meu marido foi buscar o carro. O hotel nem tinha garagem naquela época."', '"Conte os degraus ao descer. Se der número ímpar, suba de novo."']],
      ['o pianista cego Teodoro', 'Teodoro toca sem som: falta cada uma das cordas.', ['"Eles dançam quando eu paro. Por isso eu não paro."', '"Você tem passos de duas pessoas. A outra veio com você?"']]],
    tesouros: [['a chave sem número', 'Agi'], ['o terço de dentes', 'Pre'], ['o pé de cabra do zelador', 'For'], ['o livro de hóspedes', 'Men'], ['a lanterna azul', 'Men'], ['o sino da recepção', 'Pre']],
    vil: ['o Gerente', 'Ele veste um terno impecável e tem a voz de alguém que você perdeu.'],
    perigos: [
      ['As portas do corredor batem uma a uma, cada vez mais perto de você.', ['Segurar a última porta', 'For', 'O impacto treme até os ombros, mas a porta para. Do outro lado, algo suspira e vai embora.', 'A porta vence. Você acorda no chão, com a maçaneta marcada na testa.'], ['Correr pelo vão', 'Agi', 'Você passa de lado no último segundo e deixa para trás só um botão da roupa.', 'A quina pega o seu ombro, e o corredor inteiro parece rir.']],
      ['O elevador para entre dois andares. Um telefone toca dentro da parede.', ['Atender e escutar', 'Men', 'A voz recita andares. Você aperta os botões na mesma ordem, e as portas se abrem.', 'A voz descreve a sua morte com tanta calma que você sente a primeira dor.'], ['Exigir que abram', 'Pre', 'Você fala como quem é dono do prédio. O elevador obedece, envergonhado.', 'O elevador despenca meio andar, só para mostrar quem manda.']]],
    dilema: ['Uma voz de criança pede que você abra o quarto 704. O zelador deixou um aviso na porta: "nunca".', ['Abrir a porta', 2, 'Um menino de pijama antigo sai, agradece e se desfaz em luz no meio do corredor. O aviso cai da porta em branco.'], ['Levar as fichas do capacho e ir embora', -2, 'Você enche o bolso. Os pedidos continuam atrás de você, cada vez mais educados.', 15]],
  },
  cinturao: {
    nome: 'Estação Cinturão-9', desc: 'Ficção científica. Uma estação de mineração onde a noite dura um turno a mais.', cores: ['#17324d', '#5fb8a5'], moeda: 'créditos', cura: 'injetor médico',
    clima: ['A gravidade falha por meio segundo, e tudo flutua um dedo.', 'O reciclador de ar tosse e volta a trabalhar.', 'Lá fora, o sol é só mais uma estrela.', 'Um alarme distante toca, e ninguém parece ligar.'],
    lugares: [
      ['a doca 14', 'Uma nave sem registro está atracada, com o motor ainda morno.'],
      ['o jardim hidropônico', 'Os tomates cresceram virados para uma parede sem janela.'],
      ['o poço de mineração', 'O elevador desce quatro quilômetros, e o cabo mostra marcas de unha.'],
      ['o mercado baixo', 'Vende-se de tudo aqui, até o nome de quem comprou ontem.'],
      ['a sala dos servidores', 'Mil luzes piscam juntas quando você entra, e depois fingem que não.'],
      ['o observatório', 'O telescópio está travado em um ponto vazio do céu. Alguém soldou o eixo.']],
    inimigos: [
      ['o drone de despejo', 'Ele lê em voz alta uma ordem judicial enquanto aquece a serra.'],
      ['a mercenária de cromo', 'Metade do rosto dela é espelho, e você se vê com medo ali.'],
      ['o minerador vazio', 'O capacete está cheio de poeira brilhante que se mexe por conta própria.'],
      ['a coisa do duto', 'Ela dobra o metal como papel e imita o som do seu comunicador.'],
      ['o agente da Companhia', 'Ele oferece um contrato com uma das mãos e esconde a outra.']],
    npcs: [
      ['a mecânica Juno', 'Juno conserta um braço mecânico que ainda tenta apertar mãos.', ['"A Companhia diz que somos trezentos aqui. Eu conto trezentos e um pratos todo dia."', '"Já desmontei esta estação inteira no papel. Sobra uma sala. Sempre sobra."']],
      ['o médico Ravi', 'Ravi atende em um contêiner e nunca anota nomes.', ['"Os mineradores do poço voltam sem sonhar. Clinicamente, isso é impossível."', '"Operei alguém com o seu rosto na semana passada. Não era você, era?"']],
      ['a inteligência VESTA', 'VESTA fala por um alto-falante de elevador e escolhe as pausas com cuidado.', ['"Fui proibida de mentir. Ninguém me proibiu de esperar a pergunta certa."', '"Há onze segundos apagados da minha memória. Eu mesma os apaguei."']],
      ['o contrabandista Tico', 'Tico ri de tudo, menos da porta atrás dele.', ['"Trouxe uma caixa pesada de fora do sistema. Na chegada, ela pesava menos."', '"Vendo rotas de fuga. A última cliente devolveu a dela, por dentro da parede."']]],
    tesouros: [['a luva magnética', 'For'], ['o crachá do diretor', 'Pre'], ['o núcleo de memória', 'Men'], ['as botas de impulso', 'Agi'], ['o decodificador preto', 'Men'], ['a lâmina de plasma', 'For']],
    vil: ['o Diretor Nulo', 'O corpo dele é um traje bem passado. A voz vem de todos os alto-falantes.'],
    perigos: [
      ['O casco rasga, e o ar começa a fugir com um assobio agudo.', ['Fechar a comporta na mão', 'For', 'A manivela range, cede e fecha. O assobio morre junto com o seu fôlego.', 'A comporta fecha tarde. Você cai de joelhos com gosto de metal na boca.'], ['Refazer o circuito', 'Men', 'Dois fios, uma faísca e a comporta desce sozinha. Elegante.', 'A faísca estava do lado errado, bem na sua mão.']],
      ['Uma carga solta gira pelo corredor sem gravidade, vindo na sua direção.', ['Passar entre as caixas', 'Agi', 'Você se encolhe, gira junto e sai do outro lado quase com graça.', 'Uma quina encontra as suas costelas, no silêncio.'], ['Pedir ajuda no rádio', 'Pre', 'Um operador que nem conhece você liga a gravidade na hora exata.', 'O operador pede o seu número de funcionário. A caixa não espera.']]],
    dilema: ['Uma cápsula de fuga tem uma vaga. Uma família de mineradores e um executivo disputam o lugar com você olhando.', ['Dar a vaga à família', 2, 'Eles se espremem três onde cabia um. A menina gruda a mão no vidro até a cápsula virar um ponto.'], ['Vender a vaga ao executivo', -2, 'A transferência cai antes de a porta fechar. O corredor inteiro viu, e ninguém diz nada.', 20]],
  },
  sertao: {
    nome: 'Sertão de Ferro', desc: 'Fantasia brasileira. Uma seca de cem anos, um trem sem trilho e um trato mal feito.', cores: ['#8c3b2a', '#f0b27a'], moeda: 'mil-réis', cura: 'garrafada de umburana',
    clima: ['O sol está parado no mesmo lugar desde ontem.', 'Um redemoinho cruza a estrada com pressa de gente.', 'O chão estala de seco, e às vezes responde.', 'Vem do longe um apito de trem, e não há trilho por aqui.'],
    lugares: [
      ['a estação de Boa Morte', 'O relógio anda para trás, e os bilhetes são todos de ida.'],
      ['o açude seco', 'No fundo rachado aparece uma igreja, de portas abertas.'],
      ['a feira de Pedra Rasa', 'Vende-se água em gotas, e há fila para olhar.'],
      ['a casa-grande vazia', 'As redes balançam no alpendre, todas no mesmo compasso.'],
      ['o lajedo das pinturas', 'As figuras na pedra mudaram de lugar desde a última vez.'],
      ['a mata branca', 'Os galhos secos formam letras para quem olha de longe.']],
    inimigos: [
      ['o vaqueiro de ferro', 'Homem e cavalo foram fundidos em uma peça só, e os dois bufam.'],
      ['a onça de barro', 'Ela racha ao se mexer, e por dentro tem brasa.'],
      ['o jagunço sem sombra', 'Ele vendeu a sombra e quer a sua para repor.'],
      ['a mulher do redemoinho', 'Ela dança no meio da poeira e chama você pelo apelido de infância.'],
      ['o coronel empalhado', 'A palha sai pelos punhos, mas o chicote é novo.']],
    npcs: [
      ['a rezadeira Quitéria', 'Quitéria benze com um galho que ainda dá flor.', ['"Essa seca não é castigo, é cobrança. Alguém assinou por nós."', '"Já rezei contra o trem. Ele parou, desceu um passageiro e pediu licença."']],
      ['o cordelista Zé Fagulha', 'Zé Fagulha pendura folhetos em um barbante, e todos estão em branco.', ['"Escrevo o que ainda não aconteceu. O seu eu vendi ontem."', '"Final feliz é mais caro. É a rima que encarece."']],
      ['a maquinista Severina', 'Severina tem carvão nas mãos e um relógio parado no pescoço.', ['"O trem corre onde houve rio. Por isso ele chora no apito."', '"Eu largo a máquina no dia em que chover. Meu contrato foi esperto."']],
      ['o menino Damião', 'Damião puxa um bode que ele chama de doutor.', ['"O doutor só anda para onde tem água. Faz um ano que está sentado."', '"Vi o homem do trato. Tinha pé de gente, mas os dois do mesmo lado."']]],
    tesouros: [['a peixeira de meteoro', 'For'], ['o gibão de couro encantado', 'For'], ['a viola de sete cordas', 'Pre'], ['o folheto que muda', 'Men'], ['a alpercata do vento', 'Agi'], ['o patuá de prata', 'Pre']],
    vil: ['o Homem do Trato', 'Chapéu branco, dente de ouro e um papel com a letra de cada pessoa daqui.'],
    perigos: [
      ['O trem sem trilho surge da poeira, bem em cima de você.', ['Saltar para o estribo', 'Agi', 'Você agarra a barra, sobe e desce na curva seguinte, com as pernas bambas.', 'A barra queima de tão quente. Você solta e rola pelo cascalho.'], ['Mandar parar', 'Pre', 'Você ergue a mão. O trem freia a um palmo do seu nariz e apita baixinho.', 'O trem hesita, mas não para. O vento dele joga você longe.']],
      ['O chão rachado se abre, e uma água negra sobe pela fenda.', ['Entender o desenho das rachaduras', 'Men', 'É um mapa. Você pisa só nos rios antigos e chega ao outro lado sem se molhar.', 'Era um mapa, mas de cabeça para baixo. A água morde o seu tornozelo.'], ['Arrancar uma laje e tapar', 'For', 'A pedra pesa como um boi, e fecha a fenda com um baque.', 'A laje escapa e leva junto a pele dos seus dedos.']]],
    dilema: ['Você encontra um pote de água fresca, com um bilhete: "para os meninos da estação".', ['Levar o pote até lá', 2, 'Você caminha uma légua sem derramar. Os meninos bebem em ordem de tamanho, e o menor guarda um gole para você.'], ['Vender a água na feira', -2, 'O pote rende um bom dinheiro. O bilhete, você dobra e não consegue jogar fora.', 20]],
  },
};

Object.assign(MUNDOS, MAIS_MUNDOS); for (const k in CHEFES_MUNDO) MUNDOS[k].chefes = CHEFES_MUNDO[k];

const T = {
  missoes: [
    ['{O:npc} segura seu braço: alguém roubou {o:tes}, e as pegadas levam {a:lug}. O nome que todos evitam é o {de:alvo}.', 'Recuperar {o:tes}'],
    ['Três pessoas sumiram perto {de:lug} em três noites. {O:npc} viu a última delas acompanhada {por:alvo}.', 'Descobrir o que houve com os desaparecidos'],
    ['Um bilhete sem assinatura chega até você: "{O:alvo} vai agir {em:lug}. Ninguém mais vai acreditar em mim."', 'Impedir {o:alvo}'],
    ['{O:npc} confessa uma dívida antiga. A cobrança chegou, e quem veio cobrar foi {o:alvo}.', 'Quitar a dívida {de:npc}'],
    ['Um mapa rasgado marca {o:lug} com um círculo. No verso, escrito às pressas: "não deixe {o:alvo} chegar primeiro".', 'Chegar antes {de:alvo}'],
    ['Todos acordaram com o mesmo sonho: {o:lug} em chamas, e {o:alvo} no meio de tudo. Só você acordou com cinza nas mãos.', 'Evitar que o sonho aconteça'],
  ],
  vilao: ['Os rastros dos últimos capítulos apontam para o mesmo nome. {O:vil}. {vild} Desta vez não há intermediário entre vocês.', 'Enfrentar {o:vil}'],
  pistas: [
    'Entre os restos, você acha uma anotação com a letra trêmula de alguém que conhecia {o:alvo}.',
    'Uma marca na parede se repete aqui. Você já viu esse sinal, e agora sabe quem o deixa: {o:alvo}.',
    'Um detalhe não encaixa, e é justamente ele que explica o resto. {O:alvo} passou por este lugar.',
    'Você encontra um objeto quebrado ao meio. A outra metade deve estar com {o:alvo}.',
    'Alguém tentou apagar um nome. Apagou mal. Você lê, contra a luz, o rastro {de:alvo}.',
    'O silêncio daqui tem um motivo: todo mundo foi avisado sobre {o:alvo}. Todo mundo, menos você.',
  ],
  entrada: ['Você não veio só até aqui.', 'O ar muda antes de você entender o motivo.', 'Algo se mexe no canto do seu olho.', 'Um estalo, e depois outro, mais perto.'],
  ok: {
    For: ['Você entra com o peso do corpo inteiro, e {o:ini} recua um passo que não queria dar.', 'O golpe acerta em cheio. O som é mais feio que o ferimento.', 'Você apara, trava e devolve com o dobro da força {a:ini}.'],
    Agi: ['Quando {o:ini} ataca, você já está do outro lado, e o seu corte chegou antes.', 'Um passo curto, um giro, um acerto limpo.', 'Você finge cansaço. {O:ini} acredita, e paga por isso.'],
    Men: ['Você percebe o padrão: sempre a mesma pausa antes do ataque. É nela que você acerta.', 'O ambiente vira sua arma. Algo pesado cai exatamente onde você queria.', 'Você toca no ponto fraco {de:ini}, e até você se surpreende com o efeito.'],
    Pre: ['Você diz uma única frase, baixinho. {O:ini} vacila, e a dúvida machuca mais que lâmina.', 'Você avança sem piscar. {O:ini} tropeça na própria pressa de recuar.', 'Sua voz enche o lugar. Por um instante, quem está em perigo é {o:ini}.'],
  },
  ruim: RUIM,
  caiu: ['{O:ini} cai de joelhos, sem defesa. A decisão agora é sua.', 'Acabou. {O:ini} respira com dificuldade e espera o que você vai fazer.'],
  fim: ['Você termina o que começou. Depois, o silêncio parece alto demais.', 'Um último movimento, e está feito. Você não olha para trás tão cedo.'],
  poupa: ['Você baixa a guarda. {O:ini} demora a entender, e some sem dar as costas.', '"Vá." É só isso que você diz. {O:ini} vai, e leva essa palavra junto.'],
  volta: ['Uma sombra conhecida bloqueia o seu caminho: {o:ini}, que você poupou. Em vez de atacar, deixa algo no chão e some. "Agora estamos quites."'],
  foge: ['Você corre sem elegância nenhuma, e funciona.', 'Você derruba o que encontra pela frente e ganha os segundos de que precisava.'],
  preso: ['Você tenta sair, mas {o:ini} fecha a passagem.', 'Três passos. É tudo o que {o:ini} deixa você correr.', 'O seu caminho de fuga já tinha dono: {o:ini}.', 'Você escolhe a saída errada, e {o:ini} agradece.', 'Seu pé prende, e {o:ini} alcança você.', '{O:ini} conhece este lugar melhor do que você.'],
  achado: ['Atrás de uma tábua solta, alguém escondeu o que não conseguiu carregar.', 'Você quase passa direto. Quase. Um brilho pequeno denuncia o esconderijo.', 'Há uma bolsa aqui, dobrada com cuidado por alguém que pretendia voltar.'],
  descanso: ['Você dorme com um olho aberto, e mesmo assim sonha.', 'Você se encosta, fecha os olhos e, por algumas horas, ninguém precisa de você.', 'O descanso é curto, mas honesto. As feridas param de reclamar.'],
  chega: ['Você chega {a:lug}.', 'O caminho termina {em:lug}.', 'Depois de um bom trecho, surge {o:lug}.'],
  explorarRuim: ['Você mexe onde não devia. O barulho corre longe, e o lugar inteiro parece prender a respiração.', 'Você segue o rastro errado com toda a convicção. Quando percebe, já perdeu tempo e a direção.', 'O que parecia um esconderijo era uma armadilha velha, e ainda funcionava.', 'Você procura com pressa, passa pelo que importava e nem percebe. Alguém percebeu você.'],
  nada: ['Você procura com cuidado e só encontra o próprio rastro.', 'Nada. Mas você tem a impressão de que o lugar também estava procurando você.'],
  venceu: ['Capítulo encerrado. A notícia corre mais rápido que você, e já chega aumentada no próximo lugar.', 'Está feito. {O:npc} não diz obrigado: apenas guarda o seu lugar à mesa.', 'O perigo passou, e o mundo finge que nunca teve medo. Você sabe a verdade.'],
  oi: {
    '-1': ['{O:npc} vê você e recolhe o que tem de valor. "Você. De novo."', '"Tem coragem de voltar", diz {o:npc}, sem oferecer cadeira.'],
    0: ['{O:npc} mede você de cima a baixo. "Pois não?"', '"Rosto novo", comenta {o:npc}. "Isso costuma ser mau sinal."'],
    1: ['{O:npc} reconhece você e abre espaço. "Achei que não voltaria mais."', '"Lembro de você", diz {o:npc}. "Senta. Conta."'],
    3: ['{O:npc} sorri antes mesmo de você chegar. "Guardei uma coisa para você."', '"Se perguntarem, eu nunca vi você", diz {o:npc}, com uma piscada. "Do que precisa?"'],
  },
  generico: {
    atacar: ['Você ataca o ar, e o ar não revida. Não há inimigo aqui agora.'],
    conversar: ['Você fala em voz alta. Ninguém responde, o que já é uma resposta.'],
    fugir: ['Você confere as saídas. Por enquanto, nada está atrás de você.'],
    investigar: ['Você observa com calma, mas a situação pede uma decisão, e não um estudo.'],
    esconder: ['Você se funde às sombras por um momento. Ninguém nota, e nada muda.'],
    descansar: ['Não dá para descansar no meio disto.'],
    curar: ['Você não tem com o que se tratar agora, ou não precisa.'],
    viajar: ['Primeiro é preciso resolver o que está na sua frente.'],
    comprar: ['Não há ninguém vendendo nada aqui.'],
    ajudar: ['A intenção é boa. Falta alguém para receber.'],
    '?': ['A ideia passa pela sua cabeça, mas o momento pede outra coisa.', 'Você tenta, e o mundo não sabe bem como reagir. Talvez de um jeito mais direto.'],
  },
  enigmas: [
    ['Uma inscrição pergunta: "Quanto mais você tira de mim, maior eu fico."', 'Um buraco', ['Uma dívida', 'Uma sombra']],
    ['Uma voz sussurra: "Tenho cidades sem gente e rios sem água."', 'Um mapa', ['Um sonho', 'Um espelho']],
    ['Está riscado na porta: "Ando sem pernas e nunca volto atrás."', 'O tempo', ['O vento', 'O rio']],
    ['Um mecanismo mostra a frase: "Quem me tem não me mostra. Quem me mostra já não me tem."', 'Um segredo', ['Um tesouro', 'O medo']],
    ['Uma placa antiga diz: "Sou leve como pluma, e nem o mais forte me segura por muito tempo."', 'O fôlego', ['A fumaça', 'O sono']],
    ['Letras surgem na poeira: "Sigo você o dia inteiro e fujo quando a luz se apaga."', 'A sombra', ['A culpa', 'O eco']],
    ['Um cofre pergunta: "Falo sem boca e só respondo a quem fala primeiro."', 'O eco', ['O livro', 'O sino']],
    ['Um bilhete propõe: "Quanto mais seco eu deixo os outros, mais eu me molho."', 'A toalha', ['A chuva', 'O sal']],
  ],
  dilemas: [
    ['Alguém deixou cair uma bolsa cheia e segue andando, sem perceber.', ['Correr e devolver', 2, 'A pessoa conta o dinheiro na sua frente, chora e promete lembrar do seu nome.'], ['Guardar a bolsa', -1, 'Pesada. Mais do que devia. Você fecha o bolso e muda de caminho.', 18]],
    ['Dois irmãos brigam por uma herança e pedem que você decida, na hora.', ['Dividir ao meio', 1, 'Ninguém fica feliz, e os dois voltam para casa juntos. Deve ser isso a justiça.'], ['Cobrar pela decisão', -1, 'Eles pagam, e a briga agora é contra você. Pelo menos concordam em algo.', 12]],
    ['Um animal ferido prende a pata em uma armadilha. O dono da armadilha pode voltar a qualquer momento.', ['Soltar o animal', 1, 'Ele manca até a beira do mato, para, olha para você e só então vai.'], ['Esperar o dono e negociar', -1, 'O dono divide o lucro. Você evita olhar para a armadilha.', 10]],
  ],
};

// Junta as variações de textos.js às listas de base.
for (const k in MAIS_TEXTOS) T[k].push(...MAIS_TEXTOS[k]);
for (const a in MAIS_OK) T.ok[a] = [...(T.ok[a] || []), ...MAIS_OK[a]];
for (const k in MAIS_OI) T.oi[k].push(...MAIS_OI[k]);
T.enigmas.push(...MAIS_ENIGMAS); T.dilemas.push(...MAIS_DILEMAS);
for (const k in MAIS_MUNDO) { const w = MUNDOS[k], m = MAIS_MUNDO[k]; w.clima.push(...m.clima); w.perigos.push(...m.perigos); w.ambiente = m.ambiente; w.npcs.forEach((n, i) => n[2].push(...m.falas[i])); }

const PISTAS_PERICIA = [
  ['Sobrevivência', /sobreviv|acamp|fogueira|\btrilha|pegada|forrage|\bcac[oa]\b|abrigo/], ['Resistência', /resist|aguent|suport|prend[oe] (a respiracao|o folego)/], ['Furtividade', /furtiv|escond|sorrat|silenci|esgueir|rastej|despist/], ['Furto', /\bfurt|roub|bater carteira|surrupi/], ['Intimidação', /intimid|ameac|assust|desafi|rosn/], ['Enganação', /engan|\bment[ei]|\bmint|blef|finj|fing|disfarc|ilud/], ['Persuasão', /persuad|convenc|negoci|pec[oa]|implor|diplom|acalm/],
  ['Atuação', /cant|danc|toc[oa] (a|o|uma?) (viola|violao|flauta|musica)|assobi|recit|discurs/], ['Medicina', /medicin|curativ|trat[oa]|socorr|estanc/], ['Arcanismo', /arcan|magi|feitic|ritual|encant|runa|invoc/], ['Investigação', /investig|vasculh|procur|busc|exam|analis|revist|decifr/], ['Percepção', /percep|observ|olh|escut|ouv|cheir|espi|repar|vigi/],
  ['Conhecimento', /conhec|lembr|estud|\bl(er|eio)\b|histori|pens/], ['Pontaria', /pontaria|atir|dispar|arremess|jog[oa]|lanc[oa]|flecha|mir[oa]/], ['Acrobacia', /acrobac|salt|pul[oa]|equilibr|desvi|esquiv|corr|fuj|fug/], ['Luta corpo a corpo', /atac|golp|soc|chut|cort|bat[oe]|lut|mat(o|ar)\b|enfrent|apunhal|\bdou\b/], ['Atletismo', /atlet|escal|sub[oi]|nad[oa]|empurr|pux|ergu|levant|arranc|quebr|arromb|forc[oa]|segur|carreg/],
  ['Persuasão', /\bfal|convers|pergunt|dig[oa]|cumpriment|ajud/],
];
const periciaDe = txt => { const t = semAcento(txt); return (PISTAS_PERICIA.find(([, r]) => r.test(t)) || ['Percepção'])[0]; };
// O que o herói está usando na ação: um item do inventário ou um objeto citado no texto.
function usandoDe(s, txt) {
  const t = semAcento(txt), i = s.h.itens.find(i => { const n = semAcento(semArtigo(i.n)); return t.includes(n) || t.includes(n.split(' ')[0]) && n.split(' ')[0].length > 3; }); if (i) return semArtigo(i.n);
  const m = /(espada(?: longa| curta)?|machado|arco|flecha|faca|adaga|punhal|cajado|escudo|lança|martelo|tocha|corda|lanterna|peixeira|pistola|picareta|pedra|cadeira|garrafa|punhos?|magia|feitiço)(?![\wà-ÿ])/i.exec(txt); return m ? m[1].toLowerCase() : '';
}

const rnd = n => Math.floor(Math.random() * n);
// Rola qtd dados de n lados e soma o bônus. Limites valem para qualquer valor vindo da tela.
function rolar(lados, qtd = 1, mais = 0) {
  const lim = (v, a, b) => Math.max(a, Math.min(b, Math.trunc(Number(v)) || 0));
  const q = lim(qtd, 1, 20), m = lim(mais, -99, 99), dados = Array.from({ length: q }, () => 1 + rnd(lados));
  return { nome: `${q}d${lados}${m ? (m > 0 ? ' + ' : ' − ') + Math.abs(m) : ''}`, dados, total: dados.reduce((a, b) => a + b, m) };
}
const semAcento = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const mundoDe = s => s.mundo.base ? { ...MUNDOS[s.mundo.base], ...(s.mundo.inimigos ? { chefes: [] } : {}), ...s.mundo } : MUNDOS[s.mundo.id];

// "o lobo" -> "do lobo", "no lobo", "ao lobo", "pelo lobo"
function artigo(k, nome) {
  const m = /^(os|as|o|a) (.+)$/i.exec(nome), a = m ? m[1].toLowerCase() : '', n = m ? m[2] : nome;
  if (k === 'o') return nome;
  if (k === 'O') return nome[0].toUpperCase() + nome.slice(1);
  if (!a) return { de: 'de ', em: 'em ', a: 'a ', por: 'por ' }[k] + n;
  if (k === 'a') return { o: 'ao', a: 'à', os: 'aos', as: 'às' }[a] + ' ' + n;
  return { de: 'd', em: 'n', por: 'pel' }[k] + a + ' ' + n;
}
function encher(s, txt) {
  const w = mundoDe(s), m = s.miss || {}, c = s.cena || {};
  const v = { ini: c.ini, npc: w.npcs[c.npc != null ? c.npc : m.npc || 0][0], lug: w.lugares[c.t === 'local' && !txt.includes('alvo') || m.lug == null ? s.lug : m.lug][0], vil: w.vil[0], tes: m.tes, alvo: m.alvo };
  return txt.replace('{vild}', w.vil[1]).replace(/(^|[.!?] )\{golpe\}/g, (_, a) => a + artigo('O', c.golpe || 'o golpe')).replace(/\{golpe\}/g, c.golpe || 'o golpe').replace(/\{(\w+):(\w+)\}/g, (_, k, x) => artigo(k, v[x] || 'alguém'));
}
// Sorteia sem repetir: só volta a uma fala depois de passar por todas as outras.
function sorteia(s, chave, lista) {
  let rec = s.rec[chave] || [];
  if (rec.length >= lista.length) rec = lista.length > 1 ? rec.slice(-1) : [];
  s.rec[chave] = rec;
  // Tema vetado na sessão zero fica fora do sorteio, a menos que não sobre nada.
  const veto = ((s.limites || {}).evitar || []).map(k => LIMITES[k][1]), pode = i => !veto.length || !veto.some(r => r.test(semAcento(JSON.stringify(lista[i]))));
  let livres = lista.map((_, i) => i).filter(i => !rec.includes(i) && pode(i));
  if (!livres.length) livres = lista.map((_, i) => i).filter(pode);
  if (!livres.length) livres = lista.map((_, i) => i);
  const i = livres[rnd(livres.length)];
  if (!rec.includes(i)) rec.push(i);
  return i;
}
const diz = (s, t, k = 'n') => { s.log.push({ k, t: k === 'n' ? encher(s, t) : t }); };
const fala = (s, chave, lista) => diz(s, lista[sorteia(s, chave, lista)]);
// Item comum: { n, a } vale +1 no atributo a. Item da forja: { n, a, b } com a soma dos benefícios em b.
const valeEm = (i, a) => i.b ? i.b[a] || 0 : i.a === a ? 1 : 0, beneficios = i => Object.keys(ATR).filter(a => valeEm(i, a)).map(a => `+${valeEm(i, a)} em ${ATR[a]}`).join(', ');
// Só os 3 melhores itens de cada atributo contam: por isso vale a pena mesclar.
const bonus = (s, a) => s.h.at[a] + Math.min(ITENS_TETO, s.h.itens.map(i => valeEm(i, a)).sort((x, y) => y - x).slice(0, 3).reduce((x, y) => x + y, 0));
// ----- Ferreiro: mescla dois itens em um, com os benefícios somados. Limite de +3 por atributo em um mesmo item.
const FORJA_MAX = 3;
function previaForja(s, i, j) {
  const x = s.h.itens[i], y = s.h.itens[j]; if (!x || !y || i === j) return { erro: 'Escolha dois itens.' };
  const b = {}; let soma = 0; for (const a in ATR) { const v = valeEm(x, a) + valeEm(y, a); if (v > FORJA_MAX) return { erro: `O item passaria de +${FORJA_MAX} em ${ATR[a]}.` }; if (v) { b[a] = v; soma += v; } }
  const item = { n: x.n.replace(/ da forja$/, '').slice(0, 50) + ' da forja', a: Object.keys(b).sort((p, q) => b[q] - b[p])[0], b }, c = Math.max(cargaItem(x), cargaItem(y)), preco = soma * 10;
  if (c !== cargaItem(item)) item.c = c; // o item mesclado pesa como o mais pesado dos dois
  return { item, preco, erro: s.h.ouro < preco ? `Custa ${preco} ${mundoDe(s).moeda}, e você tem ${s.h.ouro}.` : '' };
}
function forja(s, i, j) {
  if (s.cena.t !== 'ferreiro') return false; const p = previaForja(s, i, j); if (p.erro) return false;
  const desde = s.log.length, [x, y] = [s.h.itens[i], s.h.itens[j]]; s.esc = null; s.log.push({ k: 'eu', t: `Mesclar ${x.n} e ${y.n}` });
  s.h.itens = s.h.itens.filter(k => k !== x && k !== y).concat(p.item); fala(s, 'forja', FORJA); ouro(s, -p.preco); diz(s, `${p.item.n}: ${beneficios(p.item)}`, 'ganho'); anota(s, `Mesclou ${x.n} e ${y.n} no ferreiro`); fechaTurno(s, desde); return true;
}
// Dois itens citados na conversa com o ferreiro: "mesclo a adaga com o livro".
function forjaPedida(s, texto) { if (s.cena.t !== 'ferreiro') return null; const l = s.h.itens.map((x, k) => [k, semArtigo(x.n)]).filter(([, n]) => contem(texto, n) || contem(texto, n.split(' ')[0])).map(x => x[0]); return l.length === 2 ? l : null; }
const cdDe = s => Math.min(16, 10 + Math.floor(s.cap / 2));

// Todo d20 da aventura sai daqui. Depois de desfazer ou refazer, os mesmos resultados voltam na mesma ordem.
function rola20(s) { const n = s.fila && s.fila.length ? s.fila.shift() : 1 + rnd(20); if (s.ant) s.ant.dados.push(n); return n; }
// Um d20, ou dois com vantagem ou desvantagem. O dado que não valeu vai junto, para o cartão mostrar.
function rolaCom(s, v) { const a = rola20(s); if (!v) return { n: a }; const b = rola20(s); return { n: v > 0 ? Math.max(a, b) : Math.min(a, b), n2: v > 0 ? Math.min(a, b) : Math.max(a, b), van: v }; }
// Fato que entra no diário e nos resumos.
const anota = (s, t) => { s.fatos++; s.diario.push({ c: s.cap, t: encher(s, t) }); if (s.diario.length > 300) s.diario.shift(); };
const defesa = s => 10 + bonus(s, 'Agi') + ajuste(s, 'Agi', '').v + (temTipo(s.h, 'pesada') ? 2 : 0) - (nFaixa(s.h) > 1 ? 2 : 0) + (s.cena.cb && s.cena.cb.heroi.defende ? GUARDA : 0);

// d guarda tudo o que o cartão do dado mostra; t é a mesma coisa em texto, para o histórico e a IA.
function registra(s, d) {
  if (s.cena.cb) d.rod = s.cena.cb.rod;
  diz(s, `${d.titulo}: dado ${d.n} + ${d.tot - d.n} = ${d.tot}, precisava de ${d.dt}. ${d.ok ? 'Sucesso' : 'Falha'}.`, d.ok !== !!d.quem ? 'ok' : 'ruim');
  s.log[s.log.length - 1].d = d;
  return { ok: d.ok, crit: d.n === 20, desastre: d.n === 1 };
}
let chamado = null; // pessoa citada na ação digitada: é com ela que a conversa começa
let dica = null; // perícia e objeto da ação digitada, usados pelo próximo teste
function teste(s, a, cd = cdDe(s), per = '', us = '') {
  const ch = chefeDe(s); if (ch) { if (ch.r[0] === 'esquiva' && ch.r[1] === a) cd += 3; if (s.cena.zonzo) { cd += 3; s.cena.zonzo = 0; } }
  const cb = s.cena.t === 'luta' && s.cena.cb; if (cb && per !== 'Fuga') { cd += cb.ca - cdDe(s) + (cb.inimigo.defende ? 2 : 0); cb.inimigo.defende = 0; }
  const g = dica && s.guardado && s.guardado.a === a ? s.guardado : null; if (g) s.guardado = null;
  if (dica && PERICIAS[dica.per] === a) per = dica.per;
  const dd = g ? { n: g.n, ...(g.van ? { n2: g.n2, van: g.van } : {}) } : rolaCom(s, vantagemDe(s, a, per)), n = dd.n, base = s.h.at[a], itens = bonus(s, a) - base, aj = ajuste(s, a, per); if (cb && cb.foco) { cb.foco = 0; aj.v += LEITURA; aj.t = [aj.t, `+${LEITURA} por ter defendido`].filter(Boolean).join(', '); }
  const tot = n + base + itens + aj.v; if (cb) cb.folga = tot - cd;
  const d = { titulo: per || ATR[a], atr: ATR[a], ...dd, base, itens, tot, dt: cd, ok: n === 20 || (n > 1 && tot >= cd), usando: dica && dica.us || us };
  if (aj.t) Object.assign(d, { aj: aj.v, ajt: aj.t }); if (g) d.guardado = 1;
  dica = null; if (n === 1 || n === 20) criticos.push({ bom: n === 20, luta: s.cena.t === 'luta' });
  const r = registra(s, d); if (!r.ok && ch && ch.r[0] === 'refaz') curaChefe(s, 2 + Math.floor(s.cap / 3)); return r;
}
// ----- 1 e 20 naturais do herói: o preço ou o prêmio vem no fim do turno, por cima do resultado normal.
let criticos = [];
function resolveCriticos(s) {
  const l = criticos; criticos = [];
  for (const { bom, luta } of l) {
    const h = s.h;
    if (bom) {
      fala(s, 'critBom', CRIT_BOM); mudaTensao(s, -3); xp(s, 15);
      if (luta && s.h.pv > 0) { const v = Math.min(h.max - h.pv, Math.ceil(h.max / 4)); if (v) { h.pv += v; diz(s, `O embalo devolve ${v} de vida.`, 'ok'); } } else if (!luta) { pista(s, true); tesouro(s); }
      continue;
    }
    fala(s, 'critMau', CRIT_MAU); mudaTensao(s, 3); perde1(s); avancaRelogio(s, s.relogios.find(r => r.cap), 2);
    if (s.cena.t === 'derrota') continue;
    // Quem já caiu neste turno não apanha de novo ao acordar.
    if (!luta || s.cena.t === 'luta') dano(s, 3 + rnd(4) + Math.floor(s.cap / 2));
  }
}
// Prêmio certo: metade das vezes, um item secreto do mundo. Senão, um item que falta ou, sem nenhum faltando, um bom dinheiro.
function tesouro(s) {
  const sec = SECRETOS[s.mundo.base || s.mundo.id].filter(t => !s.h.itens.some(i => i.n.replace(/ da forja$/, '') === t[0]));
  if (sec.length && rnd(2)) { const [n, a] = sec[rnd(sec.length)], i = { n, a, b: { [a]: 2 } }; s.h.itens.push(i); anota(s, `Achou um item secreto: ${n}`); return diz(s, `Item secreto: ${n} (${beneficios(i)}).`, 'ganho'); }
  const f = mundoDe(s).tesouros.concat(EQUIPS).filter(t => !s.h.itens.some(i => i.n === t[0])); if (!f.length) return ouro(s, 30 + s.cap * 3); const [n, a] = f[rnd(f.length)]; s.h.itens.push({ n, a }); diz(s, `Você guarda ${n} (+1 em ${ATR[a]}).`, 'ganho');
}
// Perda certa: um achado ou objeto da história; sem nenhum, metade do dinheiro. Item com benefício não se perde aqui.
function perde1(s) {
  const h = s.h, n = h.trof.length + h.bolsa.length; if (!n) { if (h.ouro) ouro(s, -Math.ceil(h.ouro / 2)); return; }
  const k = rnd(n), x = k < h.trof.length ? h.trof.splice(k, 1)[0].n : h.bolsa.splice(k - h.trof.length, 1)[0]; diz(s, `Você perde: ${x}`, 'ruim');
}
// ----- Chefes: regra própria, golpe especial anunciado um turno antes e segunda fase na metade da vida. Fichas em chefes.js.
const chefeDe = s => s.cena.t === 'luta' && s.cena.chefe ? fichaChefe(s.cena.ini) : null, regraChefe = f => REGRAS_CHEFE[f.r[0]](f.r[1]);
function curaChefe(s, n) { const c = s.cena, v = Math.min(n, c.max - c.pv); if (v > 0) { c.pv += v; diz(s, `${artigo('O', c.ini)} recupera ${v} de vida.`, 'ruim'); } }
function viraFase(s, f) {
  const c = s.cena; if (c.t !== 'luta' || c.fase || !c.pv || c.pv > c.max / 2) return;
  c.fase = 1; c.aberta = 0; diz(s, f.meio); diz(s, 'Segunda fase: o golpe especial vem com mais frequência.', 'ruim');
}
// Dano do herói depois da regra do chefe.
function filtraDano(s, f, a, d) {
  const c = s.cena, r = f.r[0], repetiu = r === 'decora' && c.ult === a; c.ult = a;
  if (r === 'casca' && !c.aberta) { if (a === f.r[1]) { c.aberta = 1; diz(s, 'A casca se quebra: agora todo golpe entra inteiro.', 'ok'); } else { diz(s, `A casca segura metade do golpe. Só ${ATR[f.r[1]]} a quebra.`, 'ruim'); return Math.ceil(d / 2); } }
  if (repetiu) { diz(s, 'O golpe já é conhecido e perde metade da força. Troque de atributo.', 'ruim'); return Math.ceil(d / 2); }
  return d;
}
// Vez do inimigo: d20 + ataque contra a Defesa do herói. extra: guarda aberta depois de uma falha. seguido: segundo golpe da mesma vez.
function ataque(s, extra = 0, seguido = false, naVez = false) {
  const c = s.cena, cb = c.cb; if (c.t !== 'luta') return; if (cb && !seguido && !naVez) return vezDoInimigo(s, extra);
  const f = chefeDe(s), forte = !!(f && c.prep);
  if (forte) { c.prep = 0; extra += 3; } else if (f && !seguido) {
    c.tv = (c.tv || 0) + 1; if ((c.fase ? c.tv % 2 === 0 : c.tv % 3 === 2)) { c.prep = 1; diz(s, f.prep); return diz(s, `Golpe especial a caminho: ${f.f}. Acerte com ${contraChefe(f)} para quebrar.`, 'ruim'); }
  }
  const g = fichaInimigo(c.ini).g, base = 2 + Math.min(6, Math.floor(s.cap / 2)) + (c.chefe ? 1 : 0) + (s.tensao > 6 ? 1 : 0), n = rola20(s), tot = n + base + extra, dt = defesa(s);
  c.golpe = forte ? f.f : g[sorteia(s, 'golpe', g)];
  const r = registra(s, { titulo: artigo('O', c.golpe), quem: c.ini, atr: 'Ataque', n, base, itens: extra, extra: 1, tot, dt, ok: n === 20 || (n > 1 && tot >= dt) });
  if (r.crit) fala(s, 'iniCrit', INI_CRITICO); else if (r.desastre) fala(s, 'iniDes', INI_DESASTRE); else if (r.ok) fala(s, 'iniOk', INI_ACERTA); else fala(s, 'iniErra', INI_ERRA);
  const forca = v => forte && cb && cb.heroi.defende ? Math.ceil(v / 2) : v; if (r.ok) dano(s, forca((1 + rnd(4) + (cb ? JEITOS[cb.jeito].dano : 0) + Math.min(5, Math.floor(s.cap / 2)) + (c.chefe ? 1 : 0) + (forte ? 3 + Math.floor(s.cap / 3) : 0) + (f && f.r[0] === 'furia' ? Math.floor((1 - c.pv / c.max) * 4) : 0)) * (r.crit ? 2 : 1)));
  if (cb && c.t !== 'luta') return;
  if (cb && r.crit && !cb.heroi.defende) { cb.heroi.sangra = FERIDA; diz(s, `${nomeSangra(s)}: você perde vida no fim das próximas ${FERIDA} rodadas.`, 'ruim'); }
  if (r.ok && f && s.cena === c) {
    if (f.r[0] === 'cobra') { if (s.h.ouro) ouro(s, -Math.min(s.h.ouro, 3 + s.cap)); else curaChefe(s, 4); }
    if (f.r[0] === 'zonzo' || forte && cb) { c.zonzo = 1; diz(s, 'Você perde o equilíbrio: o próximo teste fica 3 pontos mais difícil.', 'ruim'); }
  }
  if (r.crit) mudaTensao(s, 2);
  if (r.desastre && s.cena === c) { const v = 3 + rnd(6) + Math.floor(s.cap / 2); c.pv = Math.max(0, c.pv - v); diz(s, `${artigo('O', c.ini)} se fere no próprio erro: perde ${v} de vida.`, 'ok'); if (!c.pv) { c.t = 'caido'; fala(s, 'caiu', T.caiu); } else if (f) viraFase(s, f); }
  if (r.ok && f && f.r[0] === 'dobro' && !forte && !seguido && s.cena === c) ataque(s, 0, true);
}
function xp(s, n) {
  s.h.xp += n;
  while (s.h.xp >= s.h.niv * 60) {
    s.h.xp -= s.h.niv * 60; const a = sobeNivel(s.h);
    diz(s, `Nível ${s.h.niv}. Vida restaurada: ${s.h.max}.${a ? ` +1 em ${ATR[a]}.` : ''}${s.h.niv % 2 ? '' : ' Você tem 1 ponto livre na ficha.'}`, 'ganho'); anota(s, `Chegou ao nível ${s.h.niv}`);
  }
}
const ouro = (s, n) => { s.h.ouro = Math.max(0, s.h.ouro + n); diz(s, `${n > 0 ? '+' : '−'}${Math.abs(n)} ${mundoDe(s).moeda}`, 'ganho'); };
function dano(s, n) {
  s.h.pv = Math.max(0, s.h.pv - n);
  diz(s, `Você perde ${n} de vida.`, 'ruim'); const cb = s.cena.cb; if (cb) cb.levou += n;
  if (s.h.pv > 0) return false;
  if (cb) { s.cena.t = 'derrota'; fala(s, 'derrota', DERROTA); return true; }
  s.lug = rnd(mundoDe(s).lugares.length); s.cena = { t: 'local' };
  s.h.pv = Math.ceil(s.h.max / 2); s.h.ouro = Math.floor(s.h.ouro / 2);
  fala(s, 'morte', MORTE); anota(s, 'Caiu em combate ou em perigo e acordou {em:lug}');
  return true;
}
function pista(s, jaContada) {
  if (s.pist >= 3) return;
  s.pist++;
  if (!jaContada) fala(s, 'pistas', T.pistas);
  diz(s, `Pista ${s.pist} de 3`, 'ganho'); anota(s, `Encontrou a pista ${s.pist} de 3 sobre {o:alvo}`);
  if (s.pist === 3) fala(s, 'pronto', PRONTO);
}
function premio(s) {
  const w = mundoDe(s), faltam = w.tesouros.concat(EQUIPS).filter(t => !s.h.itens.some(i => i.n === t[0]));
  if (faltam.length && rnd(3) === 0) {
    const [n, a] = faltam[rnd(faltam.length)];
    s.h.itens.push({ n, a });
    diz(s, `Você guarda ${n} (+1 em ${ATR[a]}).`, 'ganho');
  } else if (rnd(3) === 0) { s.h.cura++; diz(s, `+1 ${w.cura}`, 'ganho'); } else ouro(s, 5 + rnd(8) + s.cap);
}
// ----- Drops: cada linha da ficha do inimigo é sorteada em separado. Quem foi poupado deixa só um drop comum.
function guarda(s, [n, r, tipo]) {
  const h = s.h, raro = r === 'c' ? '' : ` (${RARIDADE[r].n})`;
  if (tipo === 'cura') { h.cura++; return diz(s, `${n}: +1 ${mundoDe(s).cura}`, 'ganho'); }
  if (ATR[tipo] && !h.itens.some(i => i.n === n)) { h.itens.push({ n, a: tipo }); anota(s, `Conseguiu ${n}`); return diz(s, `${n}${raro}: +1 em ${ATR[tipo]}`, 'ganho'); }
  const valor = ATR[tipo] ? (r === 'r' ? 45 : 22) : tipo, tr = h.trof = h.trof || [], ja = tr.find(x => x.n === n);
  if (ja) ja.q++; else tr.push({ n, v: valor, q: 1 });
  diz(s, `${n}${raro}: vale ${valor} ${mundoDe(s).moeda}`, 'ganho');
}
function drops(s, nome, chefe, poupado) {
  const l = fichaInimigo(nome).d, comuns = l.filter(x => x[1] === 'c'); let g = poupado ? [] : l.filter(x => Math.random() < RARIDADE[x[1]].p * (chefe ? 1.6 : 1));
  if (!g.length) g = [comuns[rnd(comuns.length)]];
  diz(s, `Drops ${artigo('de', nome)}`, 'drop'); g.forEach(x => guarda(s, x));
}
const valorTrofeus = s => (s.h.trof || []).reduce((a, x) => a + x.v * x.q, 0);
const local = s => { s.cena = { t: 'local' }; };

function novaMissao(s) {
  const w = mundoDe(s), chefao = s.cap % 3 === 0, r = rnd(w.tesouros.length);
  const lug = (s.lug + 1 + rnd(w.lugares.length - 1)) % w.lugares.length;
  const m = chefao ? T.vilao : T.missoes[sorteia(s, 'missoes', T.missoes)];
  s.pist = 0;
  s.miss = { npc: sorteia(s, 'npc', w.npcs), lug, tes: w.tesouros[r][0], alvo: chefao ? w.vil[0] : w.chefes.length ? w.chefes[sorteia(s, 'chefe', w.chefes)][0] : w.inimigos[sorteia(s, 'alvo', w.inimigos)][0], chefao };
  s.cena = { t: 'local' };
  // O lugar da missão é onde o alvo está, não onde o herói está.
  cartaoLugar(s, lug); cartaoNpc(s, s.miss.npc); const pos = s.lug; s.lug = lug;
  s.miss.obj = encher(s, m[1]);
  diz(s, `Capítulo ${s.cap}`, 'cap');
  diz(s, m[0]);
  s.lug = pos;
  relogioDoCapitulo(s);
  diz(s, `Objetivo: ${s.miss.obj}. Reúna 3 pistas.`, 'ganho'); anota(s, `Nova missão: ${s.miss.obj}`);
}
function luta(s, nome, chefe) {
  const w = mundoDe(s), i = seres(w).find(x => x[0] === nome) || w.vil;
  const pv = Math.round(Math.min(34, 7 + s.cap * 2) * (chefe ? 2.4 : 1.6));
  s.cena = { t: 'luta', ini: nome, pv, max: pv, chefe: !!chefe };
  if (!chefe) fala(s, 'entrada', T.entrada);
  s.log.push({ k: 'ini', t: nome, chefe: !!chefe, pv, cb: 1 });
  diz(s, `{O:ini} está diante de você. ${i[1]}`);
  if (chefe) { const f = fichaChefe(nome); diz(s, `Regra do chefe: ${regraChefe(f)}.`, 'ganho'); diz(s, `Golpe especial: ${f.f}. Quando o preparo começar, acerte com ${contraChefe(f)} para quebrar.`, 'ganho'); }
  iniciaCombate(s);
}
function encontro(s) {
  const w = mundoDe(s), r = rnd(100);
  if (s.poup.length && r < 12) {
    s.cena = { t: 'local', ini: s.poup.shift() };
    fala(s, 'volta', T.volta); s.h.cura++; diz(s, `+1 ${w.cura}`, 'ganho'); pista(s); return local(s);
  }
  if (r < 42) return luta(s, w.inimigos[sorteia(s, 'ini', w.inimigos)][0]);
  if (r < 62) { const i = sorteia(s, 'perigo', w.perigos); s.cena = { t: 'perigo', i }; return diz(s, w.perigos[i][0]); }
  if (r < 77) {
    const i = sorteia(s, 'enigma', T.enigmas), e = T.enigmas[i], alts = [e[1], ...e[2]].sort(() => Math.random() - .5);
    s.cena = { t: 'enigma', i, alts }; return diz(s, e[0]);
  }
  if (r < 88) {
    const ds = [w.dilema, ...T.dilemas], i = sorteia(s, 'dilema', ds);
    s.cena = { t: 'dilema', i }; return diz(s, ds[i][0]);
  }
  fala(s, 'achado', T.achado); premio(s); pista(s);
}

// Ação própria da classe, quando dá para usar.
function especial(s) { const e = CLASSES[s.h.classe].esp; return !e || e.exige && !temTipo(s.h, e.exige) || e.vida && s.h.pv <= e.vida ? [] : [{ id: 'esp', l: e.l + (e.vida ? ` (−${e.vida} de vida)` : ''), a: e.a, per: e.per, i: e.a === 'Agi' || e.a === 'Con' ? 'atacar' : 'estrela' }]; }
// Opções da cena atual: { id, l: rótulo, a: atributo testado, i: intenção reconhecida no texto livre }
function opcoes(s) {
  const w = mundoDe(s), c = s.cena;
  const cura = s.h.cura && s.h.pv < s.h.max ? [{ id: 'cura', l: `Usar ${w.cura} (${s.h.cura})`, i: 'curar' }] : [];
  if (c.t === 'local') return [
    ...(s.pist >= 3 ? [{ id: 'climax', l: encher(s, 'Ir atrás {de:alvo}'), i: 'atacar', forte: 1 }] : []),
    { id: 'explorar', l: 'Explorar o lugar', a: 'Men', per: 'Investigação', i: 'investigar' }, { id: 'falar', l: 'Procurar alguém para conversar', i: 'conversar' },
    { id: 'viajar', l: 'Seguir viagem', i: 'viajar' }, { id: 'loja', l: 'Comprar suprimentos', i: 'comprar' }, { id: 'ferreiro', l: 'Ir ao ferreiro', i: 'forjar' }, { id: 'descansar', l: 'Descansar', i: 'descansar' }, ...cura];
  if (c.t === 'ferreiro') return [...(s.h.itens.length > 1 ? [{ id: 'forjar', l: 'Mesclar dois itens', i: 'forjar', forte: 1 }] : []), { id: 'sair', l: 'Sair da forja', i: 'fugir' }];
  if (c.t === 'viagem') return [...c.dest.map(d => ({ id: 'ir' + d, l: 'Ir ' + artigo('a', w.lugares[d][0]), i: 'viajar' })), { id: 'sair', l: 'Ficar por aqui', i: 'fugir' }];
  if (c.t === 'luta') return [
    { id: 'For', l: 'Atacar com força', a: 'For', i: 'atacar' }, { id: 'Agi', l: 'Golpe rápido', a: 'Agi', i: 'esconder' },
    { id: 'Men', l: 'Explorar uma fraqueza', a: 'Men', i: 'investigar' }, { id: 'Pre', l: 'Intimidar', a: 'Pre', i: 'conversar' },
    ...especial(s), ...(c.cb ? [{ id: 'defender', l: 'Defender', i: 'defender' }] : []),
    ...(faixaDe(s.h).k === 'preso' ? [] : [{ id: 'fugir', l: 'Fugir', a: 'Agi', per: 'Fuga', i: 'fugir' }]), ...cura];
  if (c.t === 'derrota') return opcoesDerrota(s);
  if (c.t === 'caido') return [{ id: 'poupar', l: 'Poupar e ficar com um drop comum', i: 'ajudar' }, { id: 'fim', l: 'Acabar com isso e revistar tudo', i: 'atacar' }];
  if (c.t === 'perigo') { const p = w.perigos[c.i]; return [1, 2].map(k => ({ id: 'p' + k, l: p[k][0], a: p[k][1], i: { For: 'atacar', Agi: 'fugir', Men: 'investigar', Pre: 'conversar' }[p[k][1]] })); }
  if (c.t === 'enigma') return [...c.alts.map((l, k) => ({ id: 'e' + k, l })), { id: 'sair', l: 'Deixar para lá', i: 'fugir' }];
  if (c.t === 'dilema') { const d = [w.dilema, ...T.dilemas][c.i]; return [{ id: 'd1', l: d[1][0], i: 'ajudar' }, { id: 'd2', l: d[2][0], i: 'comprar' }]; }
  if (c.t === 'npc') return [
    ...(c.perg ? [] : [{ id: 'info', l: encher(s, 'Perguntar sobre {o:alvo}'), a: 'Pre', per: 'Persuasão', i: 'conversar' }]),
    ...(c.hist ? [] : [{ id: 'hist', l: 'Ouvir a sua história', i: 'investigar' }]),
    ...(s.h.ouro >= 10 && !c.deu ? [{ id: 'dar', l: `Ajudar com 10 ${w.moeda}`, i: 'ajudar' }] : []),
    { id: 'furtar', l: 'Tentar furtar', a: 'Agi', per: 'Furto', i: 'esconder' }, { id: 'sair', l: 'Despedir-se', i: 'fugir' }];
  if (c.t === 'loja') return [
    ...(valorTrofeus(s) ? [{ id: 'vender', l: `Vender achados por ${valorTrofeus(s)}`, i: 'comprar' }] : []),
    ...(s.h.ouro >= 12 ? [{ id: 'bcura', l: `Comprar ${w.cura} por 12`, i: 'comprar' }] : []),
    ...(s.h.ouro >= 40 && c.item ? [{ id: 'bitem', l: `Comprar ${c.item[0]} por 40 (+1 ${ATR[c.item[1]]}, carga ${cargaItem({ n: c.item[0] })})` }] : []),
    ...(MOCHILAS[(s.h.moch || 0) + 1] && s.h.ouro >= MOCHILAS[(s.h.moch || 0) + 1].preco ? [{ id: 'bmoch', l: `Comprar ${MOCHILAS[(s.h.moch || 0) + 1].n} por ${MOCHILAS[(s.h.moch || 0) + 1].preco} (carga +${MOCHILAS[(s.h.moch || 0) + 1].mais})` }] : []),
    { id: 'sair', l: 'Sair da banca', i: 'fugir' }];
}

const INTENCOES = [
  ['defender', /\b(defend[oe]r?|me protejo|bloquei[oa]|aparo)\b/], ['forjar', /\b(ferreir|forja|bigorna|mescl)/],
  ['curar', /\b(cur|remedi|tratar|curativ|frasco|pocao|injet|ampola|garrafada)/], ['fugir', /\b(fug|corr|escap|recu|sair|sai|vou embora|ir embora|desist|despe)/],
  ['descansar', /\b(descans|dorm|durm|acamp|sent|esper)/], ['comprar', /\b(compr|vend|loja|mercado|negoci|troc)/],
  ['ajudar', /\b(ajud|poup|salv|dar|dou|doar|devolv|proteg|perdo|solt)/], ['esconder', /\b(escond|furt|roub|sorrat|silenci|esgueir|golpe rapido|esquiv|desvi)/],
  ['conversar', /\b(convers|fal|pergunt|dig|diz|convenc|intimid|ameac|grit|persuad|cumpriment)/],
  ['atacar', /\b(atac|bat|lut|mat(?:o|ar|e)\b|golp|soc|chut|cort|atir|acert|enfrent|empurr|quebr|avanc|derrot)/],
  ['investigar', /\b(investig|procur|explor|olh|observ|examin|analis|estud|vasculh|busc|ler|leio|abr)/], ['viajar', /\b(viaj|vou|ir|and|caminh|segu|part|entr)/],
];
const intencao = t => (INTENCOES.find(([, r]) => r.test(semAcento(t))) || ['?'])[0];

// Perícia da ação digitada: a do teste já rolado na ficha, ou a que o texto pede. Falar puxa sempre para Presença.
function periciaDoTurno(s, texto, modo, sugerida) {
  if (s.guardado) return { per: s.guardado.per, a: s.guardado.a };
  let per = sugerida || periciaDe(texto); if (modo === 'falar' && PERICIAS[per] !== 'Pre') per = 'Persuasão';
  return { per, a: PERICIAS[per] };
}
const falado = (t, m) => m === 'agir' ? { k: 'eu', t } : { k: 'eu', t: m === 'falar' && !/^["“]/.test(t) ? `“${t}”` : t, m };
// Ação digitada sem IA: escolhe entre as opções da tela ou faz um teste da perícia que o texto pede.
function livre(s, texto, modo = 'agir', pedida = '') {
  s.esc = null; if (modo === 'guiar') return guiaSemIA(s, texto);
  const f = modo === 'agir' && !pedida && forjaPedida(s, texto); if (f) { const p = previaForja(s, f[0], f[1]); if (!p.erro) return forja(s, f[0], f[1]); const n = s.log.length; s.log.push({ k: 'eu', t: texto }); diz(s, `O ferreiro balança a cabeça. ${p.erro}`); return fechaTurno(s, n); }
  const desde = s.log.length, cap = s.cap;
  const ops = opcoes(s), t = semAcento(texto).trim(), semArt = x => semAcento(x).replace(/^(ir (ao|a|aos|as)|os?|as?|uma?) /, ''), i = intencao(texto), { per, a } = periciaDoTurno(s, texto, modo, pedida), us = usandoDe(s, texto);
  const direto = modo === 'agir' && !pedida && ops.find(o => semAcento(o.l) === t) || modo === 'agir' && !pedida && ops.find(o => /^(e\d|ir\d)/.test(o.id) && t.includes(semArt(o.l)));
  // Com teste: em luta e perigo vale a perícia do texto. Sem teste: só o que não tem risco, como viajar ou comprar.
  const pedeTeste = pedida || s.guardado || modo === 'falar' || /\b(teste|rol[ao]|rolar|d20)\b/.test(t), o = direto || (!pedeTeste && i !== '?' && ops.find(o => o.i === i && !(s.cena.t === 'luta' && o.a && o.id !== 'fugir') && !(s.cena.t === 'perigo')));
  s.log.push(falado(texto, modo));
  if (o && !(i === 'atacar' && s.cena.t === 'local' && o.id !== 'climax')) { const antes = s.log.length; const k = achaCartoes(s, texto).map(c => mundoDe(s).npcs.findIndex(n => mesmo(n[0], c.n))).find(k => k >= 0); chamado = k === undefined ? null : k; dica = { per, us }; executa(s, o.id); dica = chamado = null; if (!s.log.slice(antes).some(l => l.d)) s.log.splice(antes, 0, { k: 'ganho', t: 'Sem teste: ação sem risco' }); }
  else {
    dica = { per, us }; const r = teste(s, a), luta = s.cena.t === 'luta';
    if (r.crit && luta) fala(s, 'crit', CRITICO); if (r.desastre) fala(s, 'des', DESASTRE);
    if (r.ok) fala(s, (luta ? 'ok' : 'lok') + a, luta ? T.ok[a] : LIVRE.ok[a]); else fala(s, (luta ? 'ruim' : 'lruim') + a, luta ? RUIM[a] : LIVRE.ruim[a]);
    consequencia(s, a, r, rnd(3) ? 'nada' : 'pista', rnd(2) === 0);
  }
  andamento(s, desde, cap); fechaTurno(s, desde);
}
// O que muda no jogo depois do teste de uma ação digitada.
function consequencia(s, a, r, efeito, machuca, jaContada) {
  const c = s.cena;
  if (c.t === 'luta') {
    if (!r.ok) return ataque(s, 2);
    if (efeito === 'escapar') { fimLuta(s, 'você escapou'); return local(s); }
    return golpeia(s, a, r.crit);
  }
  if (c.t === 'perigo') { local(s); if (r.ok) { xp(s, 12); pista(s, jaContada); } else dano(s, 2 + rnd(4)); return; }
  if (!r.ok) { if (machuca) dano(s, 1 + rnd(3)); return; }
  xp(s, 4);
  if (c.t !== 'local' && c.t !== 'npc') return;
  if (efeito === 'pista') pista(s, jaContada);
}
function golpeia(s, a, crit, mais = 0, guarda = 0) {
  const c = s.cena, f = chefeDe(s); let d = Math.max(1, 2 + rnd(6) + bonus(s, a) + mais) * (crit ? 2 : 1); if (f) d = filtraDano(s, f, a, d);
  c.pv = Math.max(0, c.pv - d); diz(s, `${artigo('O', c.ini)} perde ${d} de vida.`, 'ok'); const cb = c.cb;
  if (cb) { cb.deu += d; if (c.pv && a === 'For' && cb.folga >= 5) { cb.inimigo.sangra = FERIDA; diz(s, `Golpe firme. ${nomeSangra(s)}: ${c.ini} perde vida no fim das próximas ${FERIDA} rodadas.`, 'ok'); } }
  if (f && c.pv) {
    const quebra = c.prep && (crit || f.c.includes(a)); if (quebra) c.prep = 0; viraFase(s, f);
    if (f.r[0] === 'espinho' && f.r[1] === a && dano(s, 2 + Math.floor(s.cap / 4))) return;
    if (quebra && !crit) { diz(s, `Você quebra o preparo, e ${c.ini} perde a vez.`, 'ok'); return pulaVez(s); }
  }
  if (c.pv && crit && cb) { cb.inimigo.atordoa = 1; return ataque(s); }
  if (c.pv && crit) return diz(s, `${artigo('O', c.ini)} fica sem reação e perde a vez.`, 'ok');
  if (c.pv) return ataque(s, -guarda); c.t = 'caido'; fala(s, 'caiu', T.caiu);
}
function jogar(s, id) {
  const o = opcoes(s).find(o => o.id === id);
  if (!o) return;
  s.esc = null; const desde = s.log.length, cap = s.cap;
  diz(s, o.l, 'eu'); executa(s, id); andamento(s, desde, cap); fechaTurno(s, desde);
}
// shortcut: guarda as últimas 1000 falas por campanha, perto de 200 KB; para guardar tudo, trocar localStorage por IndexedDB
const apara = s => { if (s.log.length > LOG_MAX) { const c = s.log.splice(0, s.log.length - LOG_MAX); if (s.ant) s.ant.corte.push(...c); } };

function executa(s, id) {
  const w = mundoDe(s), c = s.cena;
  if (id === 'cura') {
    const v = Math.min(s.h.max - s.h.pv, 10 + s.h.niv * 2 + (s.h.classe === 'clerigo' ? 6 : 0));
    s.h.cura--; s.h.pv += v; diz(s, `Você recupera ${v} de vida.`, 'ok');
    ataque(s);
    return;
  }
  if (id === 'sair') { diz(s, { npc: 'Vocês se despedem, e cada um volta aos próprios problemas.', loja: 'Você agradece e segue.', ferreiro: 'O martelo volta a bater antes de você cruzar a porta.', enigma: 'Há perguntas que podem esperar.', viagem: 'Melhor ficar mais um pouco.' }[c.t]); return local(s); }
  if (c.t === 'local') {
    // Carga demais: não dá um passo para fora daqui.
    if (faixaDe(s.h).k === 'preso' && (id === 'viajar' || id === 'climax' && s.lug !== s.miss.lug)) { fala(s, 'preso2', NAO_ANDA); return diz(s, `Carga ${cargaDe(s.h)} de ${cargaMax(s.h)}. Largue algo no inventário para seguir.`, 'ruim'); }
    if (id === 'explorar') {
      const r = teste(s, 'Men', cdDe(s), 'Investigação'); if (r.ok) { fala(s, 'ambiente', w.ambiente); if (r.crit) return; return rnd(9) ? encontro(s) : fala(s, 'nada', T.nada); }
      fala(s, 'explorarRuim', T.explorarRuim);
      const azar = rnd(3);
      if (azar === 0) luta(s, w.inimigos[sorteia(s, 'ini', w.inimigos)][0]); else if (azar === 1) dano(s, 1 + rnd(3));
      return;
    }
    if (id === 'climax') { s.lug = s.miss.lug; fala(s, 'chega', T.chega); return luta(s, s.miss.alvo, true); }
    if (id === 'viajar') {
      const dest = w.lugares.map((_, i) => i).filter(i => i !== s.lug).sort(() => Math.random() - .5).slice(0, 3);
      s.cena = { t: 'viagem', dest }; return diz(s, 'O caminho se divide. Para onde?');
    }
    if (id === 'falar') {
      const npc = chamado != null ? chamado : sorteia(s, 'conversa', w.npcs), r = s.rel[npc] || 0;
      s.cena = { t: 'npc', npc }; cartaoNpc(s, npc);
      diz(s, w.npcs[npc][1]);
      const k = r < 0 ? '-1' : r >= 3 ? 3 : r > 0 ? 1 : 0;
      return fala(s, 'oi' + k, T.oi[k]);
    }
    if (id === 'loja') {
      const f = w.tesouros.concat(EQUIPS).filter(t => !s.h.itens.some(i => i.n === t[0]));
      s.cena = { t: 'loja', item: f.length ? f[rnd(f.length)] : null };
      return diz(s, s.h.ouro < 12 ? 'Quem vende olha para a sua bolsa magra e nem mostra a mercadoria boa.' : 'Alguém estende um pano no chão e exibe pouca coisa, mas coisa boa.');
    }
    if (id === 'ferreiro') {
      s.cena = { t: 'ferreiro' }; fala(s, 'ferreiro', FERREIRO); return diz(s, s.h.itens.length > 1 ? '"Traga duas peças. Eu devolvo uma, com a força das duas."' : '"Para mesclar, preciso de duas peças com benefício. Volte quando tiver."');
    }
    if (id === 'descansar') {
      fala(s, 'descanso', T.descanso); mudaTensao(s, -2); if (s.h.fad) { s.h.fad = 0; diz(s, 'A fadiga passa.', 'ok'); }
      const mato = s.h.classe === 'sobrevivente'; if (rnd(mato ? 12 : 4) === 0) return luta(s, w.inimigos[sorteia(s, 'ini', w.inimigos)][0]);
      s.h.pv = Math.min(s.h.max, s.h.pv + Math.ceil(s.h.max * (mato ? .85 : .6)));
      return diz(s, `Vida: ${s.h.pv} de ${s.h.max}`, 'ok');
    }
  }
  if (id === 'forjar') return diz(s, '"Quais duas?", pergunta o ferreiro, já de tenaz na mão. Diga o nome delas.');
  if (c.t === 'viagem') {
    s.lug = +id.slice(2); local(s); cartaoLugar(s, s.lug); anota(s, `Viajou ${artigo('a', w.lugares[s.lug][0])}`);
    fala(s, 'chega', T.chega); diz(s, w.lugares[s.lug][1] + ' ' + w.clima[sorteia(s, 'clima', w.clima)]);
    const fx = faixaDe(s.h); if (fx.k === 'esmagado') { s.h.fad = Math.min(FADIGA_MAX, (s.h.fad || 0) + 1); diz(s, `O peso cobra a viagem. Fadiga ${s.h.fad}: −${pesoFadiga(s.h)} em testes físicos até você descansar.`, 'ruim'); }
    if (rnd(s.h.classe === 'sobrevivente' ? 6 + fx.perigo : fx.perigo) === 0) encontro(s);
    return;
  }
  if (c.t === 'luta') {
    if (id === 'fugir') { if (teste(s, 'Agi', cdDe(s), 'Fuga').ok) { fala(s, 'foge', T.foge); fimLuta(s, 'você escapou'); return local(s); } fala(s, 'preso', T.preso); return ataque(s, 2); }
    if (id === 'defender') { c.cb.heroi.defende = 1; c.cb.foco = 1; fala(s, 'defende', DEFENDE); diz(s, `Defesa +${GUARDA} até a sua próxima vez, e +${LEITURA} no próximo teste.`, 'ganho'); return ataque(s); }
    if (id === 'esp') {
      const e = CLASSES[s.h.classe].esp; if (e.vida) { s.h.pv -= e.vida; diz(s, `O ritual cobra ${e.vida} de vida.`, 'ruim'); } if (e.tensao) mudaTensao(s, e.tensao);
      const r = teste(s, e.a, cdDe(s), e.per, armaDoBotao(s, 'esp')); if (r.crit) fala(s, 'crit', CRITICO); if (r.desastre) fala(s, 'des', DESASTRE);
      if (!r.ok) { fala(s, 'ruim' + e.a, RUIM[e.a]); return ataque(s, e.guarda ? 0 : 2 + (e.exposto || 0)); }
      fala(s, 'ok' + e.a, T.ok[e.a]); if (e.cura && s.h.pv < s.h.max) { const v = Math.min(e.cura, s.h.max - s.h.pv); s.h.pv += v; diz(s, `Você recupera ${v} de vida.`, 'ok'); }
      return golpeia(s, e.a, r.crit, e.dano, e.guarda || 0);
    }
    const r = teste(s, id, cdDe(s), { For: 'Ataque com força', Agi: 'Golpe rápido', Men: 'Explorar fraqueza', Pre: 'Intimidação' }[id], armaDoBotao(s, id));
    if (r.crit) fala(s, 'crit', CRITICO); if (r.desastre) fala(s, 'des', DESASTRE);
    if (r.ok) { fala(s, 'ok' + id, T.ok[id]); golpeia(s, id, r.crit); } else { fala(s, 'ruim' + id, RUIM[id]); ataque(s, 2); }
    return;
  }
  if (c.t === 'derrota') return saiDaDerrota(s, id);
  if (c.t === 'caido') {
    const cb = c.cb; if (id === 'poupar') { fala(s, 'poupa', T.poupa); s.rep++; if (!c.chefe && !s.poup.includes(c.ini)) s.poup.push(c.ini); } else { fala(s, 'fim', T.fim); s.rep--; }
    if (cb) fimLuta(s, id === 'poupar' ? 'vitória, e você poupou o inimigo' : 'vitória', c.chefe ? 45 : 15); else anota(s, id === 'poupar' ? `Venceu e poupou ${c.ini}` : `Derrotou ${c.ini}`); drops(s, c.ini, c.chefe, id === 'poupar');
    if (c.chefe) {
      s.cena = { t: 'local' }; fala(s, 'venceu', T.venceu); ouro(s, 20 + s.cap * 3); xp(s, 45); s.cap++;
      return novaMissao(s);
    }
    local(s); ouro(s, 3 + rnd(6) + s.cap); xp(s, 15);
    if (rnd(3)) pista(s);
    return;
  }
  if (c.t === 'perigo') {
    const p = w.perigos[c.i][+id[1]], r = teste(s, p[1]);
    local(s); diz(s, r.ok ? p[2] : p[3]);
    if (r.ok) { xp(s, 12); pista(s); } else dano(s, 2 + rnd(4));
    return;
  }
  if (c.t === 'enigma') {
    const certo = c.alts[+id[1]] === T.enigmas[c.i][1];
    local(s);
    if (certo) { diz(s, 'Algo destrava com um clique satisfeito. Resposta certa.'); xp(s, 15); premio(s); pista(s); } else { diz(s, `Um estalo seco, e a resposta errada cobra o seu preço. Era: ${T.enigmas[c.i][1].toLowerCase()}.`); dano(s, 2); }
    return;
  }
  if (c.t === 'dilema') {
    const d = [w.dilema, ...T.dilemas][c.i][+id[1]];
    local(s); diz(s, d[2]); s.rep += d[1];
    diz(s, `Reputação: ${reputacao(s)}`, 'ganho');
    if (d[3]) ouro(s, d[3]); else { xp(s, 10); pista(s); }
    return;
  }
  if (c.t === 'npc') {
    const n = c.npc, rel = v => { s.rel[n] = (s.rel[n] || 0) + v; };
    if (id === 'info') {
      c.perg = 1;
      const r = teste(s, 'Pre', cdDe(s) - Math.max(-3, Math.min(4, s.rel[n] || 0)), 'Persuasão');
      if (r.ok) { diz(s, '{O:npc} olha em volta, abaixa a voz e conta o que sabe.'); pista(s); xp(s, 8); } else diz(s, '"Não sei de nada", responde {o:npc}, rápido demais.');
    } else if (id === 'hist') { c.hist = 1; fala(s, 'h' + n, w.npcs[n][2]); rel(1); }
    else if (id === 'dar') { c.deu = 1; ouro(s, -10); rel(1); s.rep++; diz(s, '{O:npc} fecha a mão sobre o que recebeu. "Não vou esquecer."'); }
    else {
      const r = teste(s, 'Agi', cdDe(s) + 1, 'Furto');
      if (r.ok) { diz(s, 'Seus dedos trabalham enquanto os seus olhos concordam com a conversa.'); ouro(s, 8 + rnd(8)); s.rep--; } else { diz(s, '{O:npc} segura o seu pulso. "Saia daqui. E eu vou contar para todo mundo."'); rel(-3); s.rep -= 2; }
      local(s);
    }
    return;
  }
  if (c.t === 'loja') {
    if (id === 'vender') { const x = valorTrofeus(s); s.h.trof = []; diz(s, 'A pessoa examina cada peça contra a luz, resmunga e paga o que vale.'); return ouro(s, x); }
    if (id === 'bcura') { ouro(s, -12); s.h.cura++; diz(s, `+1 ${w.cura}`, 'ganho'); }
    else if (id === 'bmoch') { const m = MOCHILAS[++s.h.moch]; ouro(s, -m.preco); diz(s, `Você troca de bagagem: ${m.n}. Capacidade de carga: ${cargaMax(s.h)}.`, 'ganho'); } else {
      ouro(s, -40); s.h.itens.push({ n: c.item[0], a: c.item[1] }); diz(s, `Você guarda ${c.item[0]} (+1 em ${ATR[c.item[1]]}).`, 'ganho'); c.item = null;
    }
  }
}
const NAO_ANDA = ['Você ajeita as alças, dá um passo e para. O corpo inteiro diz que não.', 'A bagagem puxa para trás com mais força do que você puxa para a frente.', 'Você sai do lugar por um instante. O peso traz você de volta.'];
// Avisa quando a carga muda para uma faixa ruim, ou quando sai dela.
function avisaCarga(s) { const h = s.h, n = nFaixa(h), antes = h.fx === undefined ? 1 : h.fx; h.fx = n; if (n > 1 && n > antes) diz(s, `${FAIXAS[n].n}: carga ${cargaDe(h)} de ${cargaMax(h)}. ${FAIXAS[n].t}`, 'ruim'); else if (antes > 1 && n < 2) diz(s, 'O peso voltou ao normal.', 'ok'); }
const reputacao = s => s.rep <= -5 ? 'temida' : s.rep < 0 ? 'duvidosa' : s.rep < 3 ? 'desconhecida' : s.rep < 9 ? 'respeitada' : 'lendária';

function novoJogo({ mundo, nome, classe, origem, desc, semente, foto, tracos, limites }) {
  const C = CLASSES[classe], at = { ...C.at }; at[ORIGENS[origem].a]++; const vida = vidaMax({ at, niv: 1 });
  const s = {
    v: FORMATO, guia: [], fila: [], diario: [], cartoes: [], mem: memoriaNova(), turnos: 0, fatos: 0, sess: null, sessoes: [], limites: limites || { evitar: [], livre: '', tom: 'normal' }, mundo, tensao: 2, relogios: [], missoes: [], npcs: [], notas: {}, esc: null, cap: 1, pist: 0, rep: 0, rel: {}, poup: [], rec: {}, log: [], cena: { t: 'local' },
    h: { nome, classe, origem, desc, semente, foto: foto || null, tracos: tracos || null, at, pv: vida, max: vida, xp: 0, niv: 1, pts: 0, ouro: 15, cura: 2, moch: 0, fad: 0, itens: [{ n: C.item[0], a: C.item[1] }], trof: [], bolsa: [] },
  };
  const w = mundoDe(s);
  s.lug = rnd(w.lugares.length); cartaoLugar(s, s.lug);
  diz(s, ORIGENS[origem].t);
  diz(s, `Hoje, o caminho traz ${nome} até aqui: ${w.lugares[s.lug][0]}. ${w.lugares[s.lug][1]} ${w.clima[sorteia(s, 'clima', w.clima)]}`);
  novaMissao(s);
  return s;
}

// Mundo do jogador: nomes próprios sobre a base de um dos mundos prontos.
function criarMundo({ base, nome, desc, lugares, inimigos, vilao }) {
  const lista = t => String(t || '').split(/[,\n]/).map(x => x.trim().slice(0, 60)).filter(Boolean).map(comArtigo);
  const b = MUNDOS[base], m = { base, id: 'meu', nome: nome.trim(), desc: (desc || '').trim() || 'Um mundo criado por você.' };
  const l = lista(lugares), i = lista(inimigos), v = lista(vilao)[0];
  if (l.length) m.lugares = [...l.map((n, k) => [n, b.lugares[k % b.lugares.length][1]]), ...b.lugares].slice(0, Math.max(3, l.length));
  if (i.length) m.inimigos = [...i.map(n => [n, 'O olhar não promete conversa.']), ...b.inimigos].slice(0, Math.max(3, i.length));
  if (v) m.vil = [v, 'Tudo o que deu errado por aqui leva a este rosto.'];
  return m;
}
const comArtigo = n => /^(os?|as?) /i.test(n) ? n[0].toLowerCase() + n.slice(1) : (/a$/i.test(n.split(' ')[0]) ? 'a ' : 'o ') + n;

// ---------- Retrato: lê a descrição e desenha. Todas as cores e formas saem destas tabelas. ----------
const CORES = { preto: '#1d1a22', castanho: '#5b3824', loiro: '#d9ae5a', ruivo: '#b5482a', branco: '#e9e6e0', grisalho: '#a3a3a8', azul: '#2f6fae', verde: '#3f8a58', roxo: '#74479b', rosa: '#d9729b', vermelho: '#b3282d', prata: '#c3cad3', dourado: '#d8a53a', laranja: '#d9722e', cinza: '#7d828c', mel: '#b87a2b', violeta: '#7d58b8', marrom: '#6b4630' };
const APELIDO = [[/pret|negr|escur/, 'preto'], [/castanh|moren/, 'castanho'], [/loir|louro|loura/, 'loiro'], [/ruiv/, 'ruivo'], [/branc|platinad/, 'branco'], [/grisalh/, 'grisalho'], [/azu/, 'azul'], [/verde/, 'verde'], [/rox/, 'roxo'], [/rosa/, 'rosa'], [/vermelh/, 'vermelho'], [/pratead|prata/, 'prata'], [/dourad/, 'dourado'], [/laranja/, 'laranja'], [/cinz/, 'cinza'], [/\bmel\b/, 'mel'], [/violeta/, 'violeta'], [/marro/, 'marrom']];
const PELES = { clara: '#efc9a8', media: '#d49f74', parda: '#b97f55', escura: '#7a4b30', retinta: '#52311f', verde: '#7fa05e', azul: '#7fa3c4', cinza: '#a5a4ab' };

// t: traços lidos pelo Gemini; valem sobre a leitura por palavras. Só entram valores que existem nas tabelas.
const ESTILOS = ['careca', 'raspado', 'curto', 'longo', 'cacheado', 'afro', 'coque', 'tranca', 'dreads', 'moicano'], TRAJES = ['tunica', 'terno', 'moletom', 'jaqueta', 'camiseta', 'armadura'];
const BARBAS = ['rala', 'curta', 'longa', 'cavanhaque'], ARMAS = ['espada', 'machado', 'arco', 'cajado'], CORPOS = ['magro', 'medio', 'forte', 'gordo'];
const SINAIS = ['velho', 'bigode', 'cicatriz', 'tapa', 'oculos', 'capuz', 'chapeu', 'bone', 'coroa', 'mascara', 'orelha', 'orelhaBicho', 'chifre', 'presa', 'metal', 'brinco', 'tatuagem', 'sardas', 'sorriso', 'bravo'];
function lerRetrato(desc, semente = 1, t = null) {
  const p = lerPalavras(desc, semente);
  if (!t) return p;
  const da = (tab, v, atual) => Object.keys(tab).includes(v) ? tab[v] : atual, um = (l, v, atual) => l.includes(v) ? v : atual;
  Object.assign(p, {
    g: um(['f', 'm'], t.g, p.g), pele: da(PELES, t.pele, p.pele), cab: da(CORES, t.corCabelo, p.cab), corBarba: da(CORES, t.corBarba, p.corBarba), estilo: um(ESTILOS, t.cabelo, p.estilo),
    olho: da(CORES, t.corOlhos, p.olho), roupa: da(CORES, t.corRoupa, p.roupa), traje: um(TRAJES, t.traje, p.traje), corChapeu: da(CORES, t.corChapeu, p.corChapeu),
    barba: um(BARBAS, t.barba, null), arma: um(ARMAS, t.arma, null), corpo: um(CORPOS, t.corpo, p.corpo), reconhecido: [],
  });
  const sinais = Array.isArray(t.sinais) ? t.sinais : [];
  for (const k of SINAIS) p[k] = sinais.includes(k);
  return p;
}
function lerPalavras(desc, semente) {
  const d = semAcento(desc).replace(/\b(sem|nao tem|nao usa|nem) (?:\w+ (?:de|do|da) )?\w+/g, ' '), tem = r => r.test(d);
  let x = (semente * 2654435761) >>> 0;
  const acaso = l => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return l[Math.floor(x / 4294967296 * l.length)]; };
  // Cor citada junto do substantivo, sem atravessar vírgula nem a próxima característica.
  const cor = subst => {
    const m = new RegExp(`(?:${subst})\\w*((?: (?!olho|cabel|barba|pele|capuz|capa|roupa|armadura|chapeu|casac|bone|moletom|jaqueta|camis|terno)[\\w-]+){0,5})`).exec(d);
    const a = m && APELIDO.find(([r]) => r.test(m[1]));
    return a ? a[1] : null;
  };
  const r = [], nota = (c, t) => { if (c) r.push(t); return c; };
  const fem = tem(/\b(mulher|menina|garota|moca|senhora|elfa|guerreira|bruxa|maga|feiticeira|cacadora|ladra|rainha|princesa|velha|ela|jovem negra|orquisa|androide feminin|feminin)/);
  const masc = !fem && tem(/\b(homem|menino|garoto|moco|rapaz|senhor|elfo|cara|samurai|cavaleiro|vampiro|orc|guerreiro|bruxo|mago|feiticeiro|cacador|ladrao|rei|principe|velho|ele|masculin|barbad)/);
  const g = fem ? 'f' : masc ? 'm' : acaso(['f', 'm']);
  const velho = nota(tem(/\b(velh|idos|anci|enrugad|rugas)/), 'idade avançada');
  let pele = null;
  const corPele = cor('pele');
  if (corPele === 'verde' || tem(/\b(orc|orqu|goblin)/)) pele = 'verde';
  else if (corPele === 'azul') pele = 'azul';
  else if (corPele === 'cinza') pele = 'cinza';
  else if (tem(/retint/)) pele = 'retinta';
  else if (corPele === 'preto' || tem(/\b(homem|mulher|jovem|rapaz|cara|moca|garota|garoto|senhor|senhora|guerreir[oa]|pessoa) negr|(^|, ?|e )negr[oa]\b/)) pele = 'escura';
  else if (tem(/\bpard[oa]|indigena|bronzead/) || corPele === 'marrom') pele = 'parda';
  else if (corPele === 'castanho' || tem(/pele moren|\b(homem|mulher|moca|rapaz|cara) moren|(^|, ?|e )moren[oa]\b/)) pele = 'media';
  else if (corPele === 'branco' || tem(/pele clar|palid|\b(homem|mulher|moca|rapaz|cara|menin[oa]|garot[oa]|guerreir[oa]) branc/)) pele = 'clara';
  if (pele) r.push('tom de pele');
  pele = pele || acaso(['clara', 'media', 'parda', 'escura', 'retinta']);

  const careca = nota(tem(/\b(careca|calv|cabeca raspada)/), 'careca');
  let cab = cor('cabel') || cor('tranc') || cor('cachos') || cor('moicano') || (tem(/ruiv/) ? 'ruivo' : tem(/\bloir|\blour/) ? 'loiro' : tem(/grisalh/) ? 'grisalho' : null);
  if (cab && !careca) r.push('cabelo ' + cab);
  cab = cab || (velho ? 'grisalho' : acaso(['preto', 'castanho', 'castanho', 'loiro', 'ruivo']));
  const estilos = [['raspado', /cabelos? raspad|raspadinho/, 'cabelo raspado'], ['dreads', /dread/, 'dreads'], ['moicano', /moicano/, 'moicano'], ['tranca', /tranc/, 'tranças'], ['coque', /coque/, 'coque'], ['afro', /\b(afro|black power|crespo)/, 'cabelo crespo'], ['cacheado', /(cachead|cachos|encaracolad)/, 'cabelo cacheado'], ['longo', /cabel\w*(?: [\w-]+){0,4} (long|comprid)|cabeludo/, 'cabelo longo'], ['curto', /cabel\w*(?: [\w-]+){0,4} curt/, 'cabelo curto']];
  const e = !careca && estilos.find(q => tem(q[1]));
  if (e) r.push(e[2]);
  const estilo = careca ? 'careca' : e ? e[0] : g === 'f' ? acaso(['longo', 'cacheado', 'coque']) : acaso(['curto', 'curto', 'cacheado', 'longo']);
  const corOlho = nota(cor('olho'), 'cor dos olhos') || acaso(['castanho', 'verde', 'azul', 'mel']);
  const longa = tem(/barba(?: [\w-]+){0,3} (long|comprid|cheia|grande)/);
  const barba = nota(tem(/\b(barb(a|udo|ado)|cavanhaque)\b/), longa ? 'barba longa' : 'barba') ? (longa ? 'longa' : /cavanhaque/.test(d) ? 'cavanhaque' : /barba (por fazer|rala)/.test(d) ? 'rala' : 'curta') : null;
  const traje = tem(/armadura|couraca|cota de malha/) ? 'armadura' : tem(/\bterno|smoking/) ? 'terno' : tem(/moletom/) ? 'moletom' : tem(/jaqueta|casaco/) ? 'jaqueta' : tem(/camis/) ? 'camiseta' : 'tunica';
  if (traje !== 'tunica') r.push(traje);
  const roupa = nota(cor('capuz') || cor('capa') || cor('armadura') || cor('roupa') || cor('manto') || cor('casac') || cor('vestid') || cor('jaqueta') || cor('moletom') || cor('camis') || cor('terno'), 'cor da roupa') || acaso(['vermelho', 'azul', 'verde', 'marrom', 'roxo']);
  return {
    g, velho, pele: PELES[pele], cab: CORES[cab], corBarba: CORES[cor('barba') || cab], estilo, olho: CORES[corOlho === 'preto' ? 'marrom' : corOlho], barba, roupa: CORES[roupa],
    bigode: nota(tem(/bigod/), 'bigode'), cicatriz: nota(tem(/cicatri/), 'cicatriz'), tapa: nota(tem(/tapa-?\s?olho|caolh|um olho so/), 'tapa-olho'),
    oculos: nota(tem(/oculos/), 'óculos'), capuz: nota(tem(/capuz|encapuzad/), 'capuz'), chapeu: nota(tem(/chapeu/), 'chapéu'), coroa: nota(tem(/\b(coroa|tiara)/), 'coroa'),
    traje, corChapeu: CORES[cor('bone') || cor('chapeu') || 'marrom'], bone: nota(tem(/\bbone\b/), 'boné'), mascara: nota(tem(/mascara/), 'máscara'), orelhaBicho: nota(tem(/lobisomem|licantrop|orelhas? de (gato|lobo|raposa|bicho)/), 'orelhas de bicho'),
    arma: nota((ARMAS.find(a => d.includes(a)) || (tem(/katana|sabre/) ? 'espada' : null)), 'arma'), corpo: nota(tem(/\b(gord|obes)/) ? 'gordo' : tem(/\b(forte|musculos|parrud)/) ? 'forte' : tem(/\b(magr|esguio)/) ? 'magro' : null, 'corpo') || 'medio', orelha: nota(tem(/\belf|orelhas? pontud/), 'orelhas pontudas'), chifre: nota(tem(/chifre|demoni|tiefling/), 'chifres'),
    presa: nota(tem(/\b(presas?|orc|orquisa|vampir)/), 'presas'), metal: nota(tem(/(ciborgue|cyborg|implante|robo|androide|mecanic)/), 'implante'),
    brinco: nota(tem(/brinco/), 'brincos'), tatuagem: nota(tem(/tatuag|tatuad|pintura (de guerra|no rosto|facial)/), 'marca no rosto'), sardas: nota(tem(/sarda/), 'sardas'), sorriso: nota(tem(/sorri/), 'sorriso'), bravo: nota(tem(/\b(serio|seria|brav|raiv|carrancud|sever)/), 'expressão séria'),
    boca: acaso([0, 3, 5]), nariz: acaso([0, 2, 4]), reconhecido: r,
  };
}
const tom = (hex, f) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join('');

let nSvg = 0;
function desenhar(p, cores = ['#0f5257', '#e8956f']) {
  const id = 'r' + ++nSvg, sb = tom(p.pele, .8), cs = tom(p.cab, .72), cl = tom(p.cab, 1.25), rs = tom(p.roupa, .7), rl = tom(p.roupa, 1.25), f = p.g === 'f';
  const rosto = f ? 'M62 92Q62 50 100 50Q138 50 138 92Q138 128 118 145Q108 154 100 154Q92 154 82 145Q62 128 62 92Z' : 'M60 90Q60 48 100 48Q140 48 140 90L138 122Q134 142 116 153Q108 158 100 158Q92 158 84 153Q66 142 62 122Z';
  const q = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`, l = (d, c, w = 2.5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const olho = x => `<path d="M${x - 11} 98Q${x} 88 ${x + 11} 98Q${x} 105 ${x - 11} 98Z" fill="#f7f1ea"/><circle cx="${x}" cy="97" r="5.4" fill="${p.olho}"/><circle cx="${x}" cy="97" r="2.5" fill="#120d10"/><circle cx="${x + 1.8}" cy="95" r="1.4" fill="#fff"/>` + l(`M${x - 12} 98Q${x} 86 ${x + 12} 97`, '#241a1c', f ? 3 : 2.2);
  const bolas = (pts, c) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
  const atras = p.capuz ? '' : {
    dreads: [50, 62, 138, 150].map(x => l(`M${x > 100 ? x - 14 : x + 14} 62Q${x} 90 ${x} ${x < 60 || x > 140 ? 176 : 190}`, cs, 11) + l(`M${x > 100 ? x - 14 : x + 14} 62Q${x} 90 ${x} ${x < 60 || x > 140 ? 176 : 190}`, p.cab, 5)).join(''),
    longo: q('M54 88Q48 34 100 32Q152 34 146 88Q146 150 158 192L42 192Q54 150 54 88Z', cs),
    cacheado: bolas([[58, 78, 20], [52, 104, 19], [52, 130, 18], [142, 78, 20], [148, 104, 19], [148, 130, 18], [100, 48, 28], [74, 56, 22], [126, 56, 22]], cs),
    afro: `<circle cx="100" cy="76" r="58" fill="${cs}"/>`, coque: `<circle cx="100" cy="30" r="19" fill="${cs}"/>` + l('M88 26Q100 18 112 27', cl, 2),
    tranca: q('M56 84Q52 36 100 36Q148 36 144 84L146 130L54 130Z', cs) + [54, 146].map(x => [0, 1, 2, 3, 4].map(k => `<ellipse cx="${x}" cy="${122 + k * 15}" rx="${9 - k * .7}" ry="9.5" fill="${k % 2 ? p.cab : cs}"/>`).join('') + `<circle cx="${x}" cy="195" r="4" fill="#d8a53a"/>`).join(''),
  }[p.estilo] || '';
  const frente = p.estilo === 'careca' ? l('M80 60Q92 53 106 54', tom(p.pele, 1.15), 4) : p.estilo === 'moicano' ? q('M86 62Q82 14 104 8Q122 20 114 62Q100 56 86 62Z', p.cab) + l('M98 54Q96 30 104 16', cl, 2)
    : p.estilo === 'afro' ? q('M58 92Q56 42 100 40Q144 42 142 92Q136 68 116 65Q100 61 84 65Q64 68 58 92Z', p.cab) + bolas([[72, 50, 13], [94, 40, 14], [118, 43, 14], [134, 60, 11]], p.cab)
    : p.estilo === 'cacheado' ? bolas([[66, 72, 13], [78, 58, 14], [96, 52, 15], [116, 56, 14], [132, 70, 13]], p.cab) + l('M72 58Q80 48 90 52', cl, 2)
    : p.estilo === 'raspado' ? q('M61 82Q60 44 100 44Q140 44 139 82Q134 64 114 60Q92 57 76 64Q64 70 61 82Z', p.cab, 'opacity=".6"')
    : p.estilo === 'dreads' ? q('M57 96Q52 40 100 37Q148 40 143 96Q138 68 116 62Q100 58 84 62Q62 68 57 96Z', p.cab) + l('M80 44L72 62M94 40L90 58M108 40L112 58M122 45L130 63', cs, 2.5)
    : p.estilo === 'curto' ? q('M58 94Q50 38 100 36Q150 38 142 94L136 78Q130 66 112 67Q90 68 78 60Q68 72 64 80Z', p.cab) + l('M76 50Q94 40 116 46', cl, 2.5)
    : q('M57 100Q50 40 100 37Q150 40 143 100Q140 74 112 58Q98 76 70 79Q61 86 57 100Z', p.cab) + l('M110 52Q92 66 72 70', cl, 2) + l('M118 48Q134 58 138 76', cl, 2);
  const sob = p.bravo ? [l('M66 82L90 89', cs, 4), l('M134 82L110 89', cs, 4)] : [l('M66 86Q77 78 90 84', cs, f ? 2.8 : 4), l('M110 84Q123 78 134 86', cs, f ? 2.8 : 4)];
  const orelhas = p.orelhaBicho ? q('M60 66L56 18L92 44Z', p.cab) + q('M64 54L62 32L80 46Z', '#d98b86') + q('M140 66L144 18L108 44Z', cs) + q('M136 54L138 32L120 46Z', '#b56a66') : p.orelha ? q('M62 94Q42 84 28 64Q36 104 62 116Z', p.pele) + q('M138 94Q158 84 172 64Q164 104 138 116Z', sb) : `<ellipse cx="60" cy="102" rx="8" ry="13" fill="${p.pele}"/><ellipse cx="140" cy="102" rx="8" ry="13" fill="${sb}"/>`;
  const barba = !p.barba ? '' : p.barba === 'rala' ? q('M60 108Q66 128 82 131Q100 125 118 131Q134 128 140 108Q140 134 118 154Q108 159 100 159Q92 159 82 154Q60 134 60 108Z', p.corBarba, 'opacity=".32"') : p.barba === 'cavanhaque' ? q('M88 142Q100 137 112 142Q112 164 100 170Q88 164 88 142Z', p.corBarba)
    : q(`M60 104Q66 126 82 130Q100 124 118 130Q134 126 140 104Q142 140 ${p.barba === 'longa' ? '126 172Q112 208 100 212Q88 208 74 172' : '118 160Q108 168 100 168Q92 168 82 160'}Q58 140 60 104Z`, p.corBarba) + (p.barba === 'longa' ? l('M88 160Q92 184 98 200M112 160Q108 184 102 200', tom(p.corBarba, 1.3), 1.8) : '');
  const boca = p.sorriso ? q('M86 136Q100 142 114 136Q110 149 100 149Q90 149 86 136Z', '#6d2428') + q('M89 138Q100 143 111 138L109 141Q100 145 91 141Z', '#fff') : p.bravo ? l('M88 141Q100 136 112 141', tom(p.pele, .5), 3) : f ? q(`M87 138Q94 133 100 136Q106 133 113 138Q100 ${146 + p.boca / 2} 87 138Z`, '#a8434a') : l(`M87 138Q100 ${139 + p.boca} 113 138`, tom(p.pele, .5), 3);
  const largo = { magro: .88, medio: 1, forte: 1.14, gordo: 1.2 }[p.corpo] || 1, cheio = p.corpo === 'gordo' ? 1.1 : 1, estica = (k, x) => k === 1 ? x : `<g transform="translate(${100 - 100 * k} 0) scale(${k} 1)">${x}</g>`;
  const arma = { espada: l('M150 150L186 34', '#dfe5ea', 9) + l('M186 34L168 92', '#aab4bd', 2) + l('M136 142L164 152', '#d8a53a', 7) + l('M150 150L142 176', '#5b3824', 8), machado: l('M146 190L172 40', '#6b4630', 7) + q('M168 40Q198 28 196 78Q182 66 162 74Z', '#c3cad3') + l('M196 40Q200 60 195 77', '#fff', 2), arco: l('M150 24Q206 90 158 190', '#7d5338', 6) + l('M150 24L158 190', '#e9e6e0', 1.5), cajado: l('M168 210L176 44', '#6b4630', 8) + '<circle cx="177" cy="32" r="14" fill="#7fd3e0"/><circle cx="173" cy="27" r="5" fill="#fff" opacity=".7"/>' }[p.arma] || '';
  const gola = { terno: q('M80 184L100 236L120 184L100 196Z', '#f1ece4') + q('M96 200H104L107 240H93Z', '#8f2530') + q('M66 181L84 178L98 240H70Z', rl) + q('M134 181L116 178L102 240H130Z', rs), moletom: q('M58 184Q100 232 142 184L132 172Q100 200 68 172Z', rl) + l('M86 206V232M114 206V232', '#f1ece4', 3), jaqueta: q('M78 184L88 240H112L122 184Q100 200 78 184Z', '#e4ded4') + q('M62 182L82 176L90 212L80 240H64Z', rl) + q('M138 182L118 176L110 212L120 240H136Z', rs) + l('M88 214L86 240M112 214L114 240', '#d6d9dc', 2), camiseta: l('M74 184Q100 210 126 184', rl, 5) }[p.traje];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240"><defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cores[0]}"/><stop offset="1" stop-color="${cores[1]}"/></linearGradient><clipPath id="${id}c"><path d="${rosto}"/></clipPath></defs><rect width="200" height="240" fill="url(#${id}g)"/><circle cx="142" cy="70" r="46" fill="#fff" opacity=".14"/>`
    + q('M0 190Q40 150 78 176Q130 140 200 184V240H0Z', cores[0], 'opacity=".55"')
    + (p.capuz ? q('M40 200Q28 24 100 14Q172 24 160 200Z', rs) : '') + (p.chifre ? q('M70 58Q44 46 46 12Q58 34 86 46Z', '#d8cbb5') + q('M130 58Q156 46 154 12Q142 34 114 46Z', '#a99a83') : '') + atras
    + arma + q('M80 138H120V178Q100 194 80 178Z', sb) + q('M80 150Q100 172 120 150V160Q100 178 80 160Z', tom(p.pele, .62), 'opacity=".6"')
    + estica(largo, q('M12 240Q14 192 66 180Q100 200 134 180Q186 192 188 240Z', p.roupa) + q('M134 180Q186 192 188 240H128Q142 212 134 180Z', rs)
    + (p.traje === 'armadura' ? q('M10 226Q10 186 58 180Q74 204 56 230Z', rl) + q('M190 226Q190 186 142 180Q126 204 144 230Z', tom(p.roupa, .85)) + l('M20 210Q36 196 60 196M180 210Q164 196 140 196', tom(p.roupa, .5)) + q('M66 186Q100 206 134 186L128 240H72Z', p.roupa) + l('M66 186Q100 206 134 186', tom(p.roupa, 1.5), 3) + l('M100 200V240', tom(p.roupa, .5)) : gola || l('M66 181Q82 216 100 224Q118 216 134 181', rl, 5)))
    + estica(cheio, orelhas + q(rosto, p.pele) + `<g clip-path="url(#${id}c)">` + q('M118 40Q132 90 112 160H150V40Z', sb, 'opacity=".55"') + `<ellipse cx="74" cy="116" rx="11" ry="7" fill="#d2543f" opacity=".16"/>` + '</g>'
    + (p.brinco ? '<circle cx="58" cy="119" r="4.5" fill="none" stroke="#e2b23f" stroke-width="2.5"/><circle cx="142" cy="119" r="4.5" fill="none" stroke="#e2b23f" stroke-width="2.5"/>' : '')
    + (p.velho ? l('M80 70Q100 66 120 70M66 108Q70 112 78 111M134 108Q130 112 122 111M84 124Q79 130 80 138M116 124Q121 130 120 138', tom(p.pele, .65), 1.8) : '')
    + (p.sardas ? bolas([[74, 112, 1.3], [80, 115, 1.3], [86, 112, 1.3], [114, 112, 1.3], [120, 115, 1.3], [126, 112, 1.3]], tom(p.pele, .6)) : '') + (p.tatuagem ? l('M68 108L82 122M66 116L78 128', '#1f5a72', 3.5) + l('M100 56V74', '#1f5a72', 4) : '')
    + olho(78) + (p.tapa ? q('M108 90Q122 84 136 90Q136 110 122 111Q109 110 108 90Z', '#17141a') + l('M108 91L62 74M136 91L141 88', '#17141a', 3) : olho(122))
    + (p.metal ? q('M112 82H139L137 116L120 118L112 106Z', '#9aa6b2') + '<circle cx="123" cy="98" r="8" fill="#29323b"/><circle cx="123" cy="98" r="4" fill="#ff5d4a"/>' + l('M120 118L122 134L134 128', '#6c7883', 2) : '')
    + sob.join('') + l(`M101 98Q${107 + p.nariz} 114 ${104 + p.nariz / 2} 120Q100 124 95 121`, tom(p.pele, .62), 2.5) + barba + boca + (p.presa ? q('M89 139L92 130L95 139Z', '#fff') + q('M105 139L108 130L111 139Z', '#fff') : '')
    + (p.bigode ? q('M100 127Q84 124 74 137Q90 139 100 132Q110 139 126 137Q116 124 100 127Z', p.corBarba) : '')
    + (p.cicatriz ? l('M64 80L86 122', '#8f3b38', 3) + l('M67 93L75 89M73 105L82 101', '#8f3b38', 2) : '') + (p.oculos ? '<g fill="#fff" fill-opacity=".16" stroke="#2b2226" stroke-width="3"><circle cx="78" cy="98" r="16"/><circle cx="122" cy="98" r="16"/><path d="M94 96Q100 92 106 96M62 95L58 92M138 95L142 92" fill="none"/></g>' : '')
    + (p.capuz ? q('M58 100Q56 58 100 52Q144 58 142 100Q134 72 100 66Q66 72 58 100Z', p.cab) + q('M36 208Q20 16 100 8Q180 16 164 208Q150 190 146 120Q148 50 100 46Q52 50 54 120Q50 190 36 208Z', p.roupa) + l('M54 120Q52 50 100 46Q148 50 146 120', rl, 3) : frente)
    + (p.bone && !p.capuz ? q('M58 74Q54 26 100 26Q146 26 142 74Q100 58 58 74Z', p.corChapeu) + q('M56 74Q100 54 144 74Q150 84 138 84Q100 70 62 84Q50 84 56 74Z', tom(p.corChapeu, .65)) + l('M100 27V60', tom(p.corChapeu, .75), 2) : '') + (p.mascara ? q('M62 106Q100 118 138 106L137 124Q134 142 116 153Q108 158 100 158Q92 158 84 153Q66 142 63 124Z', '#2a2530') + l('M72 122Q100 132 128 122M78 136Q100 145 122 136', '#4a4354', 2) : '') + (p.chapeu && !p.capuz ? q('M62 58Q62 12 100 14Q138 12 138 58Z', p.corChapeu) + q('M62 46H138V58H62Z', '#33211a') + q('M22 66Q60 46 100 52Q140 46 178 66Q140 72 100 68Q60 72 22 66Z', tom(p.corChapeu, 1.2)) : '') + (p.coroa ? q('M66 58L62 26L80 42L100 18L120 42L138 26L134 58Q100 48 66 58Z', '#e2b23f') + '<circle cx="100" cy="42" r="5" fill="#b3282d"/>' : '')) + '</svg>';
}
const retratoSvg = (h, cores) => desenhar(lerRetrato(h.desc, h.semente, h.tracos), cores);

// ---------- Texto digitado com IA: ela escolhe o atributo e escreve os dois finais sem ver o dado; o jogo rola depois. ----------
// Opções que a IA pode acionar sem teste: nada de ataque, investigação ou outra ação com risco.
// O chefe só entra se o jogador falar nele: um palpite da IA não pode começar a luta final.
const querChefe = (s, t) => contem(t, semArtigo(s.miss.alvo)) || contem(t, semArtigo(s.miss.alvo).split(' ')[0]) || /enfrent|confront|\bchefe\b/.test(semAcento(t));
const semRisco = (s, texto) => s.cena.t === 'luta' || s.cena.t === 'perigo' ? [] : opcoes(s).filter(o => !o.a && !['falar', 'forjar'].includes(o.id) && (o.id !== 'climax' || querChefe(s, texto)));
function preparaIA(s, texto, modo = 'agir', pedida = '') {
  const ops = opcoes(s), w = mundoDe(s), c = s.cena, t = semAcento(texto).trim();
  if (modo === 'agir' && (ops.some(o => semAcento(o.l) === t) || !pedida && forjaPedida(s, texto))) return null; // é o mesmo que clicar no botão
  return { pedido: {
    acao: texto, modo, cena: c.t,
    mundo: `${w.nome}. ${w.desc}`, lugar: w.lugares[s.lug].join(': '), objetivo: s.miss.obj,
    heroi: `${s.h.nome}, ${CLASSES[s.h.classe].n}. Forte: ${CLASSES[s.h.classe].mais} Fraqueza: ${CLASSES[s.h.classe].menos} ${ORIGENS[s.h.origem].t} Aparência: ${s.h.desc || 'não descrita'}. Reputação ${reputacao(s)}.`, estado: estadoPara(s), memoria: { essencial: s.mem.ess, resumo: s.mem.longa }, cartoes: cartoesDoTurno(s, texto).map(c => ({ nome: c.n, tipo: TIPOS_CARTAO[c.tipo], texto: c.t })),
    presente: c.t === 'luta' || c.t === 'caido' ? `${c.ini}, ${c.chefe ? `chefe do capítulo (${regraChefe(fichaChefe(c.ini))}${c.prep ? `; está preparando ${fichaChefe(c.ini).f}` : ''})` : 'inimigo'}, ${Math.round(c.pv / c.max * 100)}% da vida` : c.t === 'npc' ? w.npcs[c.npc].slice(0, 2).join(': ') : 'ninguém em especial',
    periciaRolada: s.guardado ? s.guardado.per || ATR[s.guardado.a] : pedida, orientacoes: s.guia || [],
    limites: { evitar: s.limites.evitar.map(k => LIMITES[k][0]), outros: s.limites.livre, tom: TONS[s.limites.tom] },
    opcoes: modo !== 'agir' || s.guardado || pedida ? [] : semRisco(s, texto).map(o => ({ id: o.id, texto: o.l })),
    historia: s.log.filter(l => l.k !== 'ini').slice(-16).map(l => (l.k === 'eu' ? 'Jogador: ' : '') + l.t).join('\n').slice(-5000),
  } };
}
// Devolve false se não houver nem texto para mostrar; nesse caso o motor próprio responde.
// Resposta fora do esquema: o dado rola, a narração aparece e nenhuma mudança da IA entra na ficha.
function aplicaIA(s, texto, resposta, modo = 'agir', pedida = '') {
  const ids = s.guardado || pedida ? [] : semRisco(s, texto).map(o => o.id), v = resposta && !resposta.invalido ? validaResposta(resposta, modo, ids) : { erro: 'sem resposta' }, r = v.r || salvaNarracao(resposta);
  if (!r || modo === 'guiar' && !r.sucesso.narracao) return false;
  const antes = s.cena.t, lug = s.lug, desde = s.log.length, cap = s.cap, { per, a } = periciaDoTurno(s, texto, modo, pedida || r.pericia);
  // As três sugestões só valem se a cena continua a mesma depois do resultado.
  const fecha = f => { s.esc = v.r && f && !s.cena.prep && s.cena.t === antes && s.lug === lug ? { t: antes, l: f.escolhas, p: f.testes } : null; fechaTurno(s, desde); return true; };
  s.esc = null; s.log.push(falado(texto, modo));
  if (modo === 'guiar') { s.log.push({ k: 'ganho', t: 'Sem teste: orientação ao mestre' }, { k: 'n', t: r.sucesso.narracao }); guarda5(s, texto); if (v.r) aplicaDelta(s, r.sucesso.delta, 'neutro'); return fecha(r.sucesso); }
  if (r.opcao) { diz(s, 'Sem teste: ação sem risco', 'ganho'); s.log.push({ k: 'n', t: r.sucesso.narracao }); aplicaDelta(s, r.sucesso.delta, 'neutro'); if (s.cena.t === antes) executa(s, r.opcao); return fecha(null); }
  dica = { per, us: r.usando || usandoDe(s, texto) };
  const t = teste(s, a), f = t.ok ? r.sucesso : r.falha, arriscada = antes === 'luta' || antes === 'perigo';
  if (f.narracao) s.log.push({ k: 'n', t: f.narracao }); else fala(s, (t.ok ? 'lok' : 'lruim') + a, LIVRE[t.ok ? 'ok' : 'ruim'][a]);
  consequencia(s, a, t, v.r ? r.efeito : 'nada', false, true);
  if (v.r) { aplicaDelta(s, f.delta, t.ok ? 'sucesso' : 'falha', arriscada); if (criticos.length) { resolveCriticos(s); fechaRelogios(s); } } else andamento(s, desde, cap);
  return fecha(f);
}
