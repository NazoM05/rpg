// Mundos novos e personagens prontos. Mesmo formato de MUNDOS, em motor.js. Tudo é invenção da casa.
const MAIS_MUNDOS = {
  farois: {
    nome: 'Costa dos Nove Faróis', desc: 'Fantasia heroica. Nove faróis seguram o mar da noite, e três já se apagaram.', cores: ['#1c4668', '#f2b65a'], moeda: 'conchas de prata', cura: 'caldo de estrela-do-mar',
    clima: ['O vento traz sal e cheiro de pão.', 'As gaivotas voam em fila, todas para dentro da terra.', 'A maré está baixa demais para esta hora.', 'Um raio de farol passa por você e demora um pouco a ir embora.'],
    lugares: [
      ['o Farol da Partida', 'A lente gira devagar, e cada volta mostra o mar de um dia diferente.'],
      ['a vila de Barra Funda do Céu', 'As casas são cascos de navio virados, com jardim na quilha.'],
      ['a Escadaria das Marés', 'São mil degraus de pedra. Hoje, a água cobre só os que têm nome gravado.'],
      ['o Mangue dos Lampiões', 'Os caranguejos carregam luzes nas costas e abrem caminho para quem pede licença.'],
      ['a Ilha do Sino Verde', 'O sino fica debaixo da água e toca quando um barco volta inteiro.'],
      ['o Estaleiro das Velas Vermelhas', 'Um navio enorme espera pronto há trinta anos. Falta só quem aceite o leme.']],
    inimigos: [
      ['o saqueador da maré', 'Ele usa âncora como quem usa espada, e a corrente já está girando.'],
      ['a serpente de espuma', 'Ela se desmancha quando quer e se junta onde você não olha.'],
      ['o gigante de coral', 'Peixes pequenos ainda moram no ombro dele, e nenhum parece preocupado.'],
      ['a harpia de sal', 'As asas dela racham no ar e deixam cair cristais do tamanho de facas.'],
      ['o corsário de bronze', 'A estátua desceu da praça com o mesmo sorriso e a espada desembainhada.']],
    npcs: [
      ['a capitã Jurema', 'Jurema afia um remo e diz que é por precaução.', ['"Perdi três navios e nenhum marinheiro. Escolha bem o que você quer que seja lembrado."', '"O mar da noite não é água. É tudo o que a gente deixou para fazer amanhã."']],
      ['o faroleiro Tobias', 'Tobias sobe e desce as escadas contando os degraus em voz alta.', ['"Farol não serve para mostrar o caminho. Serve para mostrar que alguém ficou acordado."', '"Quando o terceiro apagou, eu ouvi aplausos vindos do fundo."']],
      ['a aprendiz Lume', 'Lume tem doze lanternas penduradas na roupa e tropeça em todas.', ['"Dá para guardar luz em pote. O difícil é convencer ela a sair."', '"Fiz um mapa das correntes. Uma delas muda de ideia no meio."']],
      ['o cozinheiro Barnabé', 'Barnabé mexe uma panela do tamanho de um bote.', ['"Herói com fome é só gente teimosa. Coma primeiro."', '"A Rainha já foi minha freguesa. Pagava em pérolas e nunca repetia o prato."']]],
    tesouros: [['a âncora leve', 'For'], ['a bússola teimosa', 'Men'], ['o manto de vela vermelha', 'Agi'], ['o apito da capitã', 'Pre'], ['a lanterna de vaga-lume', 'Men'], ['o elmo de concha', 'For']],
    vil: ['a Rainha da Maré Preta', 'A coroa dela é feita de mastros partidos, e o vestido não termina: vira mar.'],
    perigos: [
      ['Uma onda do tamanho de uma torre se ergue e fica parada, escolhendo a hora.', ['Subir pela onda', 'Agi', 'Você corre na água como quem sobe um morro e desce do outro lado, rindo de nervoso.', 'A onda decide cair bem na sua vez.'], ['Segurar a corda do cais', 'For', 'Tudo em volta vai embora. Você e a corda ficam.', 'A corda fica. A pele das suas mãos vai junto com a onda.']],
      ['A luz do farol trava em você, e o chão começa a virar vidro sob os seus pés.', ['Desviar o raio com metal polido', 'Men', 'O reflexo volta para a lente, que pisca, confusa, e solta você.', 'O reflexo volta para os seus olhos. O mundo fica branco e duro.'], ['Falar com a luz', 'Pre', 'Você diz o seu nome e o que veio fazer. A luz faz que sim e segue viagem.', 'A luz escuta com educação e não acredita em uma palavra.']]],
    dilema: ['Um barco de pesca e um navio carregado de ouro pedem socorro ao mesmo tempo. Só há uma corda.', ['Lançar a corda ao barco de pesca', 2, 'Você puxa sete pessoas e um cachorro. O navio some sem barulho, e ninguém ali sente falta do ouro.'], ['Lançar a corda ao navio', -2, 'O dono do navio conta as moedas na sua mão. Do barco de pesca, volta só um remo.', 20]],
  },
  ramal: {
    nome: 'Ramal 33', desc: 'Horror investigativo, nos dias de hoje. Pessoas somem, e o telefone delas continua atendendo.', cores: ['#222b3a', '#d9725b'], moeda: 'reais', cura: 'kit de primeiros socorros',
    clima: ['Chove, e o poste da esquina pisca sempre no mesmo ritmo.', 'O celular perde o sinal e volta com a hora errada.', 'Um cachorro late para o andar de cima, que está vazio.', 'Passa um ônibus sem número, com todas as luzes acesas e ninguém dentro.'],
    lugares: [
      ['o plantão da delegacia', 'O painel de senhas chama números que ninguém tirou.'],
      ['o condomínio Alvorada', 'O interfone lista um apartamento a mais do que o prédio tem.'],
      ['a central telefônica desativada', 'Os cabos foram cortados há dez anos. Uma luz de chamada ainda acende.'],
      ['a estação Terminal Norte', 'A última plataforma foi fechada com tapume, e por trás dele se ouve gente esperando.'],
      ['o arquivo municipal', 'As gavetas estão em ordem, menos uma, que alguém abre toda noite.'],
      ['a rádio Madrugada AM', 'O locutor saiu de férias em março. O programa continua no ar.']],
    inimigos: [
      ['o entregador sem pedido', 'Ele segura uma sacola com o seu nome e não aceita que você não pediu nada.'],
      ['a moradora do 404', 'Ela pergunta se você viu o apartamento dela e chega mais perto a cada resposta.'],
      ['o vigia repetido', 'É a terceira vez que você passa por ele neste corredor. Desta vez, ele levanta.'],
      ['a coisa do sinal', 'Ela tem a forma de uma falha na imagem e fala com pedaços de ligações antigas.'],
      ['o perito sem digitais', 'As luvas dele não têm nada dentro, e mesmo assim apertam.']],
    npcs: [
      ['a delegada Norma', 'Norma toma café frio e cola fotos na parede sem olhar para elas.', ['"Onze desaparecidos, onze celulares ligados. Eu mesma já conversei com três. São educados."', '"Pedi transferência deste caso. O documento voltou assinado por mim, negando."']],
      ['o técnico Caio', 'Caio anda com um telefone antigo na mochila e nunca o tira do gancho.', ['"Todo ramal vai até o 32. O 33 não está em planta nenhuma, mas consome energia."', '"Rastreei uma das ligações. Ela sai do seu bolso, só que na semana que vem."']],
      ['a repórter Bete Prado', 'Bete grava tudo, até as pausas.', ['"Na minha gravação aparece uma terceira voz. Ela responde antes de eu perguntar."', '"Escrevi a matéria inteira. O jornal publicou uma receita no lugar, com o meu nome."']],
      ['o porteiro Dirceu', 'Dirceu anota quem entra e deixa uma coluna em branco para quem não sai.', ['"Conheço todo mundo pelo passo. Tem um passo aqui que é de ninguém."', '"Se o interfone tocar e for você mesmo pedindo para subir, não abra."']]],
    tesouros: [['o gravador de fita', 'Men'], ['a lanterna tática', 'Agi'], ['o distintivo emprestado', 'Pre'], ['o pé de cabra da perícia', 'For'], ['o caderno de senhas', 'Men'], ['a jaqueta refletiva', 'Agi']],
    vil: ['a Voz do Ramal', 'Não há rosto, só um telefone fora do gancho e alguém do outro lado que respira junto com você.'],
    perigos: [
      ['Todos os celulares do lugar tocam ao mesmo tempo. O seu mostra o seu próprio nome.', ['Recusar e tirar a bateria', 'Agi', 'Seus dedos são mais rápidos que o quarto toque. Os outros aparelhos se calam junto.', 'Ele atende sozinho. O que você ouve ocupa o resto da noite.'], ['Atender e mandar parar', 'Pre', '"Não autorizo", você diz. Do outro lado, alguém risca alguma coisa em um papel e desliga.', 'A sua voz sai do outro lado antes de você falar, e diz o contrário.']],
      ['A porta por onde você entrou agora dá para o mesmo cômodo.', ['Achar o que mudou', 'Men', 'O relógio da segunda sala anda para trás. Você sai por ele, contando ao contrário.', 'Tudo mudou, inclusive a ordem em que você se lembra das coisas.'], ['Arrombar a parede', 'For', 'O gesso cede. Atrás dele há um corredor comum, com cheiro comum, e isso é maravilhoso.', 'A parede cede devagar e fecha depressa.']]],
    dilema: ['Uma mãe reconhece a voz do filho desaparecido e pede só mais um minuto de ligação. Cada minuto apaga alguém de uma foto.', ['Desligar e ficar com ela', 2, 'Vocês passam a noite falando dele com o telefone no gancho. De manhã, ela agradece com um abraço.'], ['Cobrar pelo minuto a mais', -2, 'Ela paga sem olhar o valor. Na sua carteira, uma foto de família agora tem um espaço no meio.', 20]],
  },
};
// Um personagem por mundo, para começar em um minuto. A descrição já rende um retrato sem chamar a IA.
const PRONTOS = {
  valdoria: { nome: 'Íris Corvina', classe: 'ladino', origem: 'rua', desc: 'Mulher magra de cabelo preto curto, olhos cinza, cicatriz no rosto, capuz e capa verde', frase: 'Ladra aposentada. Voltou por uma dívida que não é dela.' },
  nevoa: { nome: 'Otávio Reis', classe: 'mago', origem: 'livros', desc: 'Homem velho, cabelo grisalho, bigode, óculos, terno marrom', frase: 'Avalia hotéis. Este não estava na lista quando ele saiu de casa.' },
  cinturao: { nome: 'Nara Voss', classe: 'pistoleiro', origem: 'soldo', desc: 'Mulher negra forte, cabelo raspado, olhos castanhos, jaqueta laranja', frase: 'Ex-segurança da Companhia. Sabe onde ficam as câmeras.' },
  sertao: { nome: 'Chico Alumiado', classe: 'clerigo', origem: 'palco', desc: 'Homem moreno de chapéu, barba curta preta, camiseta vermelha', frase: 'Repentista e benzedor. Já ganhou um duelo de versos contra uma assombração.' },
  farois: { nome: 'Maré Alencar', classe: 'guerreiro', origem: 'soldo', desc: 'Mulher parda de cabelo cacheado ruivo, olhos verdes, sardas, armadura azul, espada', frase: 'Prometeu acender os três faróis apagados. Ainda não sabe como.' },
  ramal: { nome: 'Davi Sampaio', classe: 'ocultista', origem: 'livros', desc: 'Homem negro de cabelo afro, óculos, barba rala, moletom cinza', frase: 'Atendente de emergência. Recebeu uma ligação da própria casa vazia.' },
};
Object.assign(MAIS_MUNDOS.farois, {
  ambiente: ['Redes de pesca secam ao sol, e uma delas ainda se debate.', 'Alguém pintou a data de hoje no casco de um barco naufragado há anos.', 'As conchas da calçada repetem conversas de ontem, bem baixinho.', 'Um degrau tem o desgaste de mil botas e uma pegada só de pé descalço.', 'Bandeirinhas de festa apontam contra o vento.', 'Um remo fincado na areia dá flor todo verão, e já é quase verão.', 'Há uma mesa posta para nove, com três lugares virados.', 'O sal desenhou na pedra um mapa que muda com a umidade.'],
}); {
  const f = MAIS_MUNDOS.farois, r = MAIS_MUNDOS.ramal;
  f.clima.push('Nuvens baixas passam por entre as casas como carneiros.', 'O mar está liso, e isso deixa todo pescador de mau humor.', 'Chove só do lado de fora da baía.', 'O sol se põe em dois lugares, e um deles está mentindo.');
  f.perigos.push(
    ['A ponte de corda perde uma tábua a cada passo seu, sempre a próxima.', ['Correr sem olhar para baixo', 'Agi', 'Você pisa em tábuas que ainda não decidiram cair e chega antes da decisão.', 'Uma delas decide antes. A água é mais dura do que parece.'], ['Travar as cordas com o corpo', 'For', 'Você segura as duas pontas até a ponte parar de tremer. Depois atravessa, sem pressa.', 'As cordas puxam mais que você, e a ponte vira com tudo.']],
    ['Uma neblina salgada cobre o cais, e dentro dela alguém conta de dez para trás.', ['Descobrir de onde vem a contagem', 'Men', 'É só um barril com água pingando. Você o tomba no "dois", e a neblina se abre.', 'A contagem acaba atrás de você. O empurrão também.'], ['Contar junto, mais alto', 'Pre', 'A outra voz se atrapalha, perde a conta e vai embora ofendida.', 'Vocês dizem "um" juntos. A neblina aperta como mão fechada.']]);
  f.npcs[0][2].push('"Minha tripulação elegeu o cachorro para imediato. Foi a melhor decisão daquele ano."', '"Coragem é enjoo com horário marcado. Passa quando o barco sai."');
  f.npcs[1][2].push('"São duzentos e doze degraus. Ontem foram duzentos e treze, e o último me desejou boa noite."', '"Guardo um fósforo para cada farol. Faltam três, e eu não gastei nenhum."');
  f.npcs[2][2].push('"Esta lanterna só acende perto de mentira. Então não me conte histórias, está quase sem óleo."', '"Quando eu crescer, quero ser farol. Todo mundo ri, menos o farol."');
  f.npcs[3][2].push('"O segredo da sopa é o segredo que me contam enquanto ela ferve."', '"Se o caldo ficar preto de repente, largue a colher e corra para o alto."');
  r.ambiente = ['O mural tem fotos de pessoas sorrindo, e em todas alguém foi recortado com cuidado.', 'A impressora solta uma folha em branco, ainda quente, e depois mais uma.', 'Um copo de café marca há três semanas a mesma mesa, e continua morno.', 'O extintor venceu em um ano que ainda não chegou.', 'As câmeras acompanham você, menos uma, que olha para trás.', 'Alguém deixou um guarda-chuva molhado. Aqui dentro não há pegadas.', 'O rádio na parede toca uma propaganda de uma loja que só abre amanhã.', 'Um recado colado no telefone diz: "se for eu, não atenda".'];
  r.clima.push('A madrugada tem cheiro de asfalto molhado e de fio queimado.', 'Todos os prédios da rua têm a mesma janela acesa.', 'O relógio da praça marca 3h33 desde cedo.', 'Um helicóptero passa baixo, sem fazer barulho nenhum.');
  r.perigos.push(
    ['A escada rolante parada começa a descer, e não há mais andar embaixo.', ['Subir contra o movimento', 'For', 'Suas pernas queimam, mas o último degrau devolve você ao chão firme.', 'Os degraus aceleram. Você cai no patamar com o joelho latindo.'], ['Achar o botão de emergência', 'Men', 'Está atrás do anúncio, onde ninguém olharia. A escada para com um suspiro.', 'O botão funciona. Ele só não desliga o que você queria.']],
    ['As luzes do corredor se apagam de duas em duas, na sua direção.', ['Correr para a última lâmpada', 'Agi', 'Você chega um passo antes. A lâmpada treme, pensa e fica acesa.', 'A última se apaga na sua mão. O que passa por você está com pressa e tem cotovelos.'], ['Ficar e perguntar quem é', 'Pre', '"Manutenção", responde alguém, sem graça. As luzes voltam todas de uma vez.', 'Quem responde usa o seu nome completo. Você perde o ar por um minuto inteiro.']]);
  r.npcs[0][2].push('"Não existe crime perfeito. Existe boletim mal preenchido."', '"Se eu parar de reconhecer você, mostre esta foto. Se eu disser que não sou eu, corra."');
  r.npcs[1][2].push('"Telefone fixo não some. A gente é que para de olhar para ele."', '"Coloquei o 33 em espera. Faz dois anos, e a musiquinha ainda está tocando."');
  r.npcs[2][2].push('"A primeira regra é conferir a fonte. A minha fonte morreu na terça e me ligou na quinta."', '"Escute o fundo do áudio. Tem um trem ali, e a linha foi arrancada em 1970."');
  r.npcs[3][2].push('"Tem morador que paga condomínio adiantado até 2090. Pontual, viu?"', '"O elevador de serviço é teimoso, mas honesto. O social eu não garanto."');
}
// Itens secretos: +2 no atributo. Não vendem, não caem de inimigo: só um 20 natural fora da luta encontra.
const SECRETOS = {
  valdoria: [['a coroa sem rachadura', 'Pre'], ['o quarto sino', 'Sab']], nevoa: [['a planta do andar que falta', 'Men'], ['o paletó do primeiro hóspede', 'Con']],
  cinturao: [['a chave da sala que sobra', 'Men'], ['o braço mecânico de Juno', 'For']], sertao: [['a chuva engarrafada', 'Con'], ['a sombra de reserva', 'Agi']],
  farois: [['o fósforo do nono farol', 'Sab'], ['o arpão que volta', 'For']], ramal: [['a agenda com números de amanhã', 'Men'], ['a ficha que nunca cai', 'Pre']],
};
