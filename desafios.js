/* Metade da Laranja · os desafios, os períodos e as perguntas do dia. */
'use strict';
/* t: completa "vou passar 7 dias ..."; r: o que vale, já escrito e editável; q: pergunta do dia; sim e feito: a resposta de cada lado;
   v: o botão de socorro; em: o aviso que o par lê; pede: a mensagem do WhatsApp; dica: o que fazer antes de desistir */
const EVITAR = ['Aguenta firme', 'Bora caminhar?', 'Tô com você', 'Um dia de cada vez'], FAZER = ['Bora, eu vou junto', 'Só dez minutos', 'Tô com você', 'Você consegue'];
const DESAFIOS = {
  acucar: { t: 'sem açúcar', r: 'nada de açúcar nem doce; fruta pode', q: 'ficou sem açúcar', sim: 'Fiquei sem', v: 'Bateu vontade de doce', em: 'Bateu vontade de doce em', pede: 'bateu vontade de doce aqui', dica: 'Antes do doce: um copo d’água, uma fruta e dez minutos longe da cozinha.', f: ['Aguenta firme', 'Bebe uma água', 'Come uma fruta', 'Bora caminhar?', 'Tô com você'] },
  alcool: { t: 'sem álcool', r: 'nada de bebida alcoólica', q: 'ficou sem álcool', sim: 'Fiquei sem', v: 'Bateu vontade de beber', em: 'Bateu vontade de beber em', pede: 'bateu vontade de beber aqui', dica: 'Antes do gole: uma água com gás e limão, e um assunto novo na mesa.', f: EVITAR, nota: 'Quem bebe todo dia deve falar com um médico antes de parar de uma vez.' },
  delivery: { t: 'sem delivery', r: 'nada de pedir comida; cozinhar junto vale', q: 'ficou sem delivery', sim: 'Fiquei sem', v: 'Bateu vontade de pedir comida', em: 'Bateu vontade de pedir comida em', pede: 'bateu vontade de pedir comida aqui', dica: 'Antes de pedir: abra a geladeira e veja o que sai em dez minutos.', f: EVITAR },
  redes: { t: 'sem rede social', r: 'nada de rede social; mensagem pode', q: 'ficou sem rede social', sim: 'Fiquei sem', v: 'Bateu vontade de rolar a tela', em: 'Bateu vontade de rolar a tela em', pede: 'bateu vontade de abrir rede social aqui', dica: 'Antes de abrir: deixe o celular em outro cômodo por dez minutos.', f: EVITAR },
  compras: { t: 'sem compra por impulso', r: 'só o que já estava na lista', q: 'ficou sem comprar por impulso', sim: 'Fiquei sem', v: 'Bateu vontade de comprar', em: 'Bateu vontade de comprar em', pede: 'bateu vontade de comprar uma coisa aqui', dica: 'Antes de comprar: anote o que é e olhe de novo amanhã.', f: EVITAR },
  corpo: { t: 'mexendo o corpo', r: '30 minutos por dia', q: 'mexeu o corpo', sim: 'Mexi', v: 'Bateu preguiça', em: 'Bateu preguiça em', pede: 'bateu preguiça de me mexer hoje', dica: 'Antes de desistir: ponha o tênis e dê uma volta no quarteirão.', f: FAZER },
  leitura: { t: 'lendo todo dia', r: '10 páginas por dia', q: 'leu', sim: 'Li', v: 'Bateu preguiça de ler', em: 'Bateu preguiça de ler em', pede: 'bateu preguiça de ler hoje', dica: 'Antes de desistir: leia uma página só. Depois você decide.', f: FAZER },
  estudo: { t: 'estudando todo dia', r: '1 hora por dia', q: 'estudou', sim: 'Estudei', v: 'Bateu preguiça de estudar', em: 'Bateu preguiça de estudar em', pede: 'bateu preguiça de estudar hoje', dica: 'Antes de desistir: dez minutos do assunto mais fácil.', f: FAZER },
  casa: { t: 'arrumando a casa', r: '15 minutos por dia', q: 'arrumou a casa', sim: 'Arrumei', v: 'Bateu preguiça de arrumar', em: 'Bateu preguiça de arrumar em', pede: 'bateu preguiça de arrumar a casa hoje', dica: 'Antes de desistir: uma música, um canto da casa.', f: FAZER },
  outro: { t: 'outro desafio', r: '', q: 'cumpriu o desafio', sim: 'Cumpri', v: 'Preciso de uma força', em: 'Precisa de uma força:', pede: 'preciso de uma força no nosso desafio', dica: 'Antes de desistir: espere dez minutos e lembre do prêmio.', f: EVITAR },
};
/* um gomo por dia, uma laranja por semana */
const PERIODOS = { 3: '3 dias', 5: '5 dias', 7: '7 dias', 14: '2 semanas', 21: '3 semanas', 28: '4 semanas' };

/* Açúcar por porção, em gramas. 1, 2, 4 e 5: rótulos lidos em 30/12/2026 (Open Food Facts e fabricante). 3: rótulo, 2,2 g por
   colher. 6 e 7: médias do estudo do Idec (néctar 9,9 g/100 ml; biscoito recheado 28,7 g/100 g). */
const PALPITES = [
  { q: 'uma lata de refrigerante de cola, 350 ml', g: 37, f: 'rótulo de uma marca conhecida' },
  { q: 'uma caixinha de achocolatado, 200 ml', g: 24, f: 'rótulo de uma marca conhecida' },
  { q: 'cinco colheres de sopa de ketchup', g: 11, f: 'rótulo de uma marca conhecida' },
  { q: 'uma lata de energético, 250 ml', g: 27, f: 'site do fabricante' },
  { q: 'duas colheres de sopa de leite condensado', g: 22, f: 'rótulo de uma marca conhecida' },
  { q: 'uma caixinha de néctar de fruta, 200 ml', g: 20, f: 'média de um estudo do Idec' },
  { q: 'um pacote de biscoito recheado, 140 g', g: 40, f: 'média de um estudo do Idec' },
];
/* Cada um responde por si e palpita o que o par respondeu. */
const DUPLAS = [
  ['Praia ou serra?', 'Praia', 'Serra'], ['Filme em casa ou cinema?', 'Em casa', 'Cinema'], ['Acordar cedo ou dormir tarde?', 'Acordar cedo', 'Dormir tarde'], ['Pizza ou hambúrguer?', 'Pizza', 'Hambúrguer'],
  ['Viajar de carro ou de avião?', 'Carro', 'Avião'], ['Cachorro ou gato?', 'Cachorro', 'Gato'], ['Frio ou calor?', 'Frio', 'Calor'], ['Mensagem ou ligação?', 'Mensagem', 'Ligação'],
  ['Cozinhar ou lavar a louça?', 'Cozinhar', 'Lavar a louça'], ['Festa cheia ou mesa pequena?', 'Festa cheia', 'Mesa pequena'], ['Comédia ou suspense?', 'Comédia', 'Suspense'], ['Planejar ou improvisar?', 'Planejar', 'Improvisar'],
  ['Voltar ao passado ou ver o futuro?', 'Passado', 'Futuro'], ['Café ou chá?', 'Café', 'Chá'], ['Show ou teatro?', 'Show', 'Teatro'], ['Sábado ou domingo?', 'Sábado', 'Domingo'],
  ['Morar no centro ou no mato?', 'Centro', 'Mato'], ['Pedir desculpa primeiro ou esperar?', 'Pedir primeiro', 'Esperar'], ['Doce ou salgado?', 'Doce', 'Salgado'], ['Livro ou série?', 'Livro', 'Série'],
  ['Surpresa ou presente escolhido?', 'Surpresa', 'Escolhido'], ['Dançar ou ficar olhando?', 'Dançar', 'Ficar olhando'], ['Mala pequena ou mala cheia?', 'Pequena', 'Cheia'], ['Dirigir ou ir de passageiro?', 'Dirigir', 'Passageiro'],
  ['Karaokê ou jogo de tabuleiro?', 'Karaokê', 'Tabuleiro'], ['Poder voar ou ficar invisível?', 'Voar', 'Invisível'], ['Chuva em casa ou sol na rua?', 'Chuva em casa', 'Sol na rua'], ['Repetir o lugar favorito ou conhecer um novo?', 'O favorito', 'Um novo'],
  ['Foto posada ou de surpresa?', 'Posada', 'De surpresa'], ['Guardar dinheiro ou gastar numa viagem?', 'Guardar', 'Viajar'], ['Silêncio ou música de manhã?', 'Silêncio', 'Música'], ['Cidade grande ou cidade pequena?', 'Grande', 'Pequena'],
  ['Rir de si ou rir dos outros?', 'De si', 'Dos outros'], ['Piquenique ou restaurante?', 'Piquenique', 'Restaurante'], ['Chegar antes ou chegar na hora?', 'Antes', 'Na hora'],
];
