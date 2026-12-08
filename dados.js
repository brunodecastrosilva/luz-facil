/* Luz Fácil · catálogo de aparelhos, cômodos e ícones.
   As potências são valores típicos de mercado, para começar: a etiqueta do aparelho da pessoa vale mais, e todo
   número pode ser trocado. Geladeira e freezer usam o consumo mensal da etiqueta do Inmetro, porque o motor liga e
   desliga sozinho. */

export const COMODOS = ['Cozinha', 'Banheiro', 'Sala', 'Quarto', 'Área de serviço', 'Escritório', 'Quintal', 'Casa toda'];

/* ícones de traço, 24 × 24 */
const I = {
  chuveiro: '<path d="M5 4h7a4 4 0 0 1 4 4v1"/><path d="M11 12a5 3 0 0 1 10 0z"/><path d="M13 15.5v1.5M16 15.5v3M19 15.5v1.5M5 4v16"/>',
  geladeira: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M6 10h12M9 6v2M9 13v3"/>',
  lampada: '<path d="M9 17h6M10 20h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V17h5.2v-1.200c0-.8.4-1.500 1-2A6 6 0 0 0 12 3z"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
  ar: '<rect x="3" y="5" width="18" height="8" rx="2"/><path d="M6 10h12M7 16c0 1.500-1 1.500-1 3M12 16c0 1.500 1 1.500 1 3M17 16c0 1.500-1 1.500-1 3"/>',
  ventilador: '<circle cx="12" cy="10" r="7"/><circle cx="12" cy="10" r="1.500"/><path d="M12 8.500c-1-3 1-4.500 2.500-4M13.300 10.800c3 .7 3.300 3.200 2.200 4.300M10.700 10.800c-2.100 2.200-4.300 1.200-4.800-.3M12 17v4M8 21h8"/>',
  lavadora: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="13" r="4.500"/><path d="M7 6h2M12 6h.01M9.500 13c1.200-1 2.600 1 4.800 0"/>',
  microondas: '<rect x="3" y="6" width="18" height="12" rx="2"/><rect x="6" y="9" width="8" height="6" rx="1"/><path d="M17.500 9.500v.01M17.500 12v.01M17.500 14.500v.01"/>',
  forno: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16M8 6.500h.01M12 6.500h.01M16 6.500h.01"/><rect x="7.500" y="12" width="9" height="5" rx="1"/>',
  ferro: '<path d="M4 17h16l-1.500-6a3 3 0 0 0-3-2.300H9"/><path d="M4 17c0-3 2-5 6-5h8.800M9 8.700V6h5"/>',
  computador: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20M9 16l-.500 4M15 16l.500 4"/>',
  celular: '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/><path d="M12.800 7l-2.300 4h3l-2.300 4"/>',
  roteador: '<rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 17h.01M11 17h.01M12 14V9M8.500 7.500a5 5 0 0 1 7 0M6 5a8.500 8.500 0 0 1 12 0"/>',
  videogame: '<path d="M7 8h10a4 4 0 0 1 4 4l.800 4.500a2 2 0 0 1-3.500 1.500L16.500 16h-9L5.700 18a2 2 0 0 1-3.500-1.500L3 12a4 4 0 0 1 4-4z"/><path d="M7.500 11v3M6 12.500h3M15.500 11.500h.01M17.500 13.500h.01"/>',
  cafeteira: '<path d="M6 8h10v7a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4z"/><path d="M16 10h1.500a2.500 2.500 0 0 1 0 5H16M9 2.500c0 1.200 1 1.300 1 2.500M12.500 2.500c0 1.200 1 1.300 1 2.500M4 21.500h14"/>',
  secador: '<path d="M3 6.500l10-2.500a5 5 0 0 1 0 10l-10-2.500z"/><path d="M11 13.800l1 6.200h3l-.700-5.600M20.500 7v4"/>',
  bomba: '<path d="M12 3.500s5 5.200 5 9.500a5 5 0 0 1-10 0c0-4.300 5-9.500 5-9.500z"/><path d="M9.500 13.500a2.500 2.500 0 0 0 2.500 2.500"/>',
  torneira: '<path d="M4 9h9a4 4 0 0 1 4 4v2h-4v-2H4z"/><path d="M8 9V5M5.500 5h5M15 18.500v1.500"/>',
  aquecedor: '<rect x="5" y="4" width="14" height="14" rx="2"/><path d="M8.500 7.500v7M12 7.500v7M15.500 7.500v7M7.500 18v2.500M16.500 18v2.500"/>',
  som: '<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="14.500" r="3"/><path d="M12 7.500h.01"/>',
  fritadeira: '<path d="M6 5h12a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a2 2 0 0 1 2-2z"/><path d="M4 12h16M9.500 15.500h5M9.500 8.500h.01"/>',
  standby: '<path d="M12 4v7"/><path d="M7.500 6.800a7 7 0 1 0 9 0"/>',
  tomada: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 11v2M15 11v2M12 14.500v1.500"/>',
  liquidificador: '<path d="M8 3h8l-1.200 11H9.200z"/><path d="M8.600 8h6.800M8 14h8l1 7H7zM12 17.500h.01"/>',
};
export const icone = t => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[t] || I.tomada}</svg>`;

/* id, nome, tipo (ícone), cômodo, potência em W, minutos por dia, dias por semana.
   modo 'mensal': kWh por mês da etiqueta. fator: parte do tempo em que o motor trabalha de verdade. */
const c = (id, nome, tipo, comodo, w, min, dias = 7, mais = {}) => ({ id, nome, tipo, comodo, w, min, dias, qtd: 1, modo: 'tempo', fator: 1, ...mais });
export const CATALOGO = [
  c('chuveiro', 'Chuveiro elétrico', 'chuveiro', 'Banheiro', 5500, 24, 7, { dica: 'Some os banhos de todo mundo num dia.' }),
  { id: 'geladeira', nome: 'Geladeira', tipo: 'geladeira', comodo: 'Cozinha', modo: 'mensal', kwhMes: 45, qtd: 1, dica: 'Use o consumo mensal da etiqueta do Inmetro.' },
  c('lampada-led', 'Lâmpada LED', 'lampada', 'Casa toda', 9, 300, 7, { qtd: 6, dica: 'O tempo é o de cada lâmpada, em média.' }),
  c('tv', 'TV', 'tv', 'Sala', 90, 300),
  c('lavadora', 'Máquina de lavar', 'lavadora', 'Área de serviço', 500, 60, 3),
  c('microondas', 'Micro-ondas', 'microondas', 'Cozinha', 1300, 10),
  c('ar-9', 'Ar-condicionado 9.000 BTU', 'ar', 'Quarto', 820, 480, 7, { fator: 0.7, dica: 'O compressor liga e desliga: a conta usa 70% do tempo.' }),
  c('ar-12', 'Ar-condicionado 12.000 BTU', 'ar', 'Sala', 1100, 480, 7, { fator: 0.7, dica: 'O compressor liga e desliga: a conta usa 70% do tempo.' }),
  c('ventilador', 'Ventilador', 'ventilador', 'Quarto', 80, 480),
  c('ventilador-teto', 'Ventilador de teto', 'ventilador', 'Sala', 100, 360),
  c('fritadeira', 'Fritadeira sem óleo', 'fritadeira', 'Cozinha', 1500, 20, 4),
  c('forno', 'Forno elétrico', 'forno', 'Cozinha', 1750, 40, 2),
  c('ferro', 'Ferro de passar', 'ferro', 'Área de serviço', 1200, 60, 1),
  c('roteador', 'Roteador Wi-Fi', 'roteador', 'Sala', 10, 1440),
  c('notebook', 'Notebook', 'computador', 'Escritório', 60, 300, 5),
  c('computador', 'Computador de mesa', 'computador', 'Escritório', 200, 240, 5),
  c('celular', 'Carregador de celular', 'celular', 'Quarto', 10, 180, 7, { qtd: 2 }),
  c('videogame', 'Videogame', 'videogame', 'Sala', 150, 120, 4),
  c('cafeteira', 'Cafeteira elétrica', 'cafeteira', 'Cozinha', 800, 15),
  c('liquidificador', 'Liquidificador', 'liquidificador', 'Cozinha', 500, 5, 4),
  c('secador', 'Secador de cabelo', 'secador', 'Banheiro', 1800, 10, 3),
  { id: 'freezer', nome: 'Freezer', tipo: 'geladeira', comodo: 'Cozinha', modo: 'mensal', kwhMes: 50, qtd: 1, dica: 'Use o consumo mensal da etiqueta do Inmetro.' },
  c('torneira', 'Torneira elétrica', 'torneira', 'Cozinha', 5000, 15),
  c('bomba', "Bomba d'água", 'bomba', 'Quintal', 600, 30),
  c('aquecedor', 'Aquecedor de ambiente', 'aquecedor', 'Quarto', 1500, 180),
  c('som', 'Caixa de som', 'som', 'Sala', 60, 120),
  c('lampada-fluor', 'Lâmpada fluorescente', 'lampada', 'Casa toda', 20, 300, 7, { qtd: 4 }),
  c('lampada-inc', 'Lâmpada incandescente', 'lampada', 'Casa toda', 60, 300, 7, { qtd: 2 }),
  c('standby', 'Aparelhos em espera na tomada', 'standby', 'Casa toda', 12, 1440, 7, { dica: 'TV, micro-ondas e carregadores gastam um pouco mesmo sem uso.' }),
  c('outro', 'Outro aparelho', 'tomada', 'Sala', 100, 60),
];

/* a casa de exemplo que o primeiro uso oferece marcada */
export const COMECO = ['chuveiro', 'geladeira', 'lampada-led', 'tv', 'lavadora', 'microondas'];

export const TIPOS = Object.keys(I);
