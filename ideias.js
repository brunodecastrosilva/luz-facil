/* Metade da Laranja · o banco do dado. Cada linha é uma meta: o quê | quantas vezes | prazo.
   Prazo: a = um ano, 6 = seis meses, 3 = três meses, m = neste mês. O texto completa "A gente vai ...". */
'use strict';
const BANCO = `
ir ao cinema|12|a
ver um filme antigo|12|a
ver um filme brasileiro|10|6
ver um documentário|6|6
fazer uma maratona de série|4|6
ir ao teatro|4|a
ir a um show|4|a
ver música ao vivo num bar|6|6
visitar um museu|6|a
ver uma exposição|6|a
ir a uma livraria sem pressa|6|6
ir a uma festa junina|3|a
assistir a um jogo no estádio|3|a
ver um espetáculo de dança|2|a
rir numa comédia ao vivo|3|a
ouvir um disco inteiro|12|6
montar uma lista de músicas|6|6
ir ao karaokê|3|6
dançar na sala|12|3
fazer uma aula de dança|8|3
jantar fora|12|a
conhecer um restaurante novo|12|a
comer comida de outro país|10|a
experimentar uma padaria nova|6|6
tomar café da manhã fora|12|a
tomar sorvete na rua|8|6
comer pastel na feira|6|6
provar uma fruta diferente|6|6
cozinhar uma receita nova|24|a
cozinhar a dois sem celular|12|3
fazer pizza em casa|6|6
fazer pão em casa|4|6
fazer massa do zero|4|6
fazer a receita de uma avó|6|a
fazer um churrasco a dois|4|6
preparar um café na cama|12|a
fazer um piquenique|6|a
jantar à luz de velas|6|6
levar marmita para o trabalho|20|3
cozinhar sem repetir prato|8|m
fazer uma noite de petiscos|6|6
criar um prato da casa|3|6
conhecer um lugar novo|12|a
viajar no fim de semana|4|a
fazer um bate e volta|6|a
conhecer uma cidade nova|4|a
dormir fora de casa|4|a
acampar|2|a
tomar banho de cachoeira|4|a
ver o mar|2|a
ver o nascer do sol|4|a
ver o pôr do sol|12|a
olhar as estrelas|6|a
fazer uma trilha|6|a
ir a um parque novo|6|6
visitar uma feira de rua|6|6
fazer turismo na própria cidade|6|a
andar de trem ou metrô à toa|2|6
pegar uma estrada sem roteiro|2|a
ficar numa pousada|2|a
visitar um mirante|4|a
fotografar um lugar bonito|12|a
sair só nós dois|24|a
ter uma noite sem celular|12|3
ter um domingo sem planos|6|6
repetir o primeiro encontro|2|a
planejar um encontro surpresa|6|6
se arrumar para sair|6|6
passear de mãos dadas|20|3
conversar no escuro antes de dormir|12|3
escrever uma carta um para o outro|4|a
deixar um bilhete escondido|12|3
mandar um áudio carinhoso|20|3
fazer massagem um no outro|8|3
tirar uma foto juntos|12|a
contar uma história da infância|12|6
fazer uma pergunta inédita|20|3
dizer um motivo de gratidão|20|m
comemorar uma vitória pequena|12|a
dormir abraçado no sofá|8|3
tomar banho de chuva|2|a
rever fotos antigas|6|a
almoçar juntos no meio da semana|8|3
buscar o outro no trabalho|6|3
fazer planos para o futuro|4|a
treinar junto|50|a
caminhar juntos|24|3
caminhar depois do jantar|12|m
andar de bicicleta|12|6
correr juntos|12|3
nadar|8|3
alongar antes de dormir|20|3
fazer ioga|12|3
jogar vôlei, futebol ou peteca|6|6
experimentar um esporte novo|4|a
fazer uma aula experimental|4|6
subir de escada juntos|20|m
participar de uma corrida de rua|2|a
patinar|3|6
remar ou andar de caiaque|2|a
pular corda|12|m
dormir antes das onze|12|m
acordar cedo para passear|6|6
beber água logo ao acordar|20|m
fazer um dia sem fritura|12|3
meditar juntos|12|3
cuidar da pele juntos|6|3
ler no mesmo sofá|20|3
ler um livro juntos|4|a
ler um conto em voz alta|8|3
trocar um livro de que gosta|4|a
estudar lado a lado|24|3
aprender palavras de outra língua|20|3
ver uma aula na internet|10|3
aprender uma música juntos|3|6
aprender um truque de mágica|3|6
fazer um curso de um dia|2|a
desenhar um ao outro|4|6
pintar um quadro|3|a
fazer algo com argila|2|a
montar um quebra-cabeça|4|a
escrever o diário de vocês|12|a
tocar ou cantar juntos|12|6
fazer um artesanato|4|6
jogar um jogo de tabuleiro|12|6
jogar baralho|12|3
jogar videogame juntos|12|3
resolver palavras cruzadas|12|3
ir ao boliche|3|6
ir ao fliperama|3|6
fazer uma noite de charadas|4|6
jogar xadrez ou dama|12|3
ir a um parque de diversões|2|a
tentar uma sala de fuga|2|a
soltar pipa|2|a
jogar mímica com amigos|3|6
visitar a família|12|a
almoçar com os pais|12|a
ligar para os avós|24|a
receber amigos em casa|6|6
rever um amigo distante|4|a
sair com outro casal|6|a
conhecer os vizinhos|3|6
brincar com os sobrinhos|6|6
reunir as duas famílias|2|a
mandar um cartão para alguém|4|a
fazer um álbum da família|2|a
lembrar o aniversário de alguém|12|a
arrumar um canto da casa|12|3
faxinar com música|8|3
doar roupas que não usam|3|a
mudar os móveis de lugar|2|a
consertar algo em casa|6|6
plantar alguma coisa|6|a
cuidar das plantas|24|6
montar uma horta pequena|2|a
organizar as fotos do celular|6|6
trocar a roupa de cama|12|3
planejar as compras da semana|12|3
arrumar a cama juntos|20|m
esvaziar uma gaveta|6|3
decorar a casa para uma festa|3|a
guardar dinheiro para um plano|12|a
olhar as contas do mês|12|a
passar um dia sem gastar|12|3
juntar moedas no cofrinho|20|3
trocar o delivery pela cozinha|12|3
vender algo que não usam|4|6
fazer um passeio de graça|8|6
passear com um cachorro|12|3
visitar uma feira de adoção|2|a
observar passarinhos|6|6
ir ao zoológico ou aquário|2|a
fazer trabalho voluntário|4|a
doar sangue|2|a
ajudar um vizinho|4|6
levar comida para quem precisa|4|a
recolher lixo numa trilha|2|a
elogiar um desconhecido|12|3
comprar de um produtor da região|8|6
ir a uma festa à fantasia|2|a
usar roupas combinando|3|a
fazer uma cápsula do tempo|2|a
gravar um vídeo de vocês|6|a
dizer sim a um convite|8|6
trocar de papel por um dia|2|6
ficar uma noite sem luz elétrica|3|6
ver um filme escolhido no escuro|6|6
fazer um dia de spa em casa|4|6
comer sobremesa antes do jantar|2|6
inventar um feriado só de vocês|2|a
visitar o lugar onde se conheceram|2|a
tomar um café num lugar novo|10|6
provar um doce de cada região|5|a
fazer um lanche da infância|6|6
tomar chá e conversar|12|3
assistir à chuva da janela|4|6
fazer uma sessão de curtas|4|6
desligar a TV e conversar|12|m
abraçar por um minuto|20|m
`.trim().split('\n').map(l => { const [s, n, p] = l.split('|'); return { s, n: +n, p }; });
const PREMIOS = {
  meio: ['uma pizza no sofá', 'um sorvete', 'um café especial', 'uma sobremesa', 'um filme à escolha', 'uma massagem', 'um hambúrguer', 'um dia sem louça', 'um cinema', 'um açaí', 'uma noite de jogos', 'um café na cama', 'um chocolate bom', 'uma flor', 'um livro', 'um banho demorado', 'um pastel de feira', 'uma soneca juntos', 'um petisco no bar', 'uma playlist nova'],
  fim: ['uma viagem curta', 'um jantar especial', 'uma noite num hotel', 'um dia de spa', 'um show', 'um passeio surpresa', 'um dia de folga', 'um presente', 'um quadro com a foto', 'um rodízio', 'uma cachoeira', 'um fim de semana fora', 'uma festa a dois', 'um piquenique', 'um ensaio de fotos', 'um jogo novo', 'uma aula juntos', 'um teatro', 'um café colonial', 'um dia na praia'],
};
