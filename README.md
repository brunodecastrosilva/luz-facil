# Luz Fácil

Veja para onde vai a sua conta de luz: quanto cada aparelho pesa, quanto a conta vai dar e o que muda se você mudar.

Aplicativo web do **Projeto Fácil**. Funciona no navegador, do celular ao computador, sem conta e sem internet depois da primeira visita. Os dados ficam só no aparelho.

Endereço: `brunodecastrosilva.github.io/luz-facil/`

## O que faz

- **Casa:** o relógio de luz mostra a estimativa do mês; o disco gira na velocidade da média da casa. Cada aparelho aparece ligado por um fio, do que mais pesa para o que menos pesa, por gasto ou por cômodo (com a casa em corte).
- **Aparelhos:** catálogo de 30 aparelhos comuns com valores típicos, todos editáveis: potência, tempo por dia, dias por semana e quantidade. Geladeira e freezer usam o consumo mensal da etiqueta.
- **Meta da conta:** um teto por mês; a Casa mostra se cabe, e o Simular e as Leituras também.
- **Minha conta de luz:** o preço do kWh sai da conta da pessoa (total, consumo e iluminação pública), com bandeira tarifária e mínimo da ligação.
- **Leituras:** com duas leituras do relógio, projeta a conta do mês, compara com a lista de aparelhos e guarda as contas que já fecharam.
- **Simular:** *Mudanças* (ideias calculadas para a casa e testes livres, com a economia por mês e por ano) e *Ao vivo* (liga os aparelhos e mostra watts, custo por hora, corrente e o disco na velocidade real).
- **Mais:** tema, animações, cópia de segurança em arquivo, restaurar, apagar tudo, como o app faz a conta.

## Como é feito

Sem etapa de build: o que está no repositório é o que vai para o ar.

| Arquivo | Para quê |
|---|---|
| `index.html` | a página, com a política de segurança de conteúdo |
| `estilo.css` | o desenho: o relógio de luz, os fios, a casa em corte, claro e escuro |
| `conta.js` | as contas, em funções puras (kWh, tarifa, leituras, ideias) |
| `dados.js` | catálogo de aparelhos, cômodos e ícones |
| `app.js` | as telas, as janelas e o estado (`localStorage`, chave `luzfacil.dados`) |
| `sw.js`, `manifest.webmanifest`, `icons/` | instalação e uso sem internet |
| `tests/` | `conta.test.mjs` (as contas) e `app.test.mjs` (o app no navegador, com axe-core) |
| `tools/` | `verificar.mjs` (antes de publicar), `giro.mjs` (fotos de todas as telas), `icones.mjs` |

```
npm install
npm start          # http://127.0.0.1:8080/luz-facil/
npm run verificar  # versão igual em todo lugar, service worker, manifesto, segredos, textos
npm test           # contas e navegador (PLAYWRIGHT_CHANNEL=chrome usa o Chrome instalado)
```

## De onde vêm os números

- Fórmula de cada aparelho: `W ÷ 1.000 × horas por dia × dias no mês × quantidade`; mês de 30 dias.
- Bandeiras (ANEEL, conferidas em 07/12/2026): amarela R$ 1,885, vermelha 1 R$ 4,463 e vermelha 2 R$ 7,877 a cada 100 kWh.
- Mínimo da ligação (custo de disponibilidade): 30, 50 e 100 kWh (mono, bi e trifásica).
- Disco do relógio: constante de 3,6 Wh por volta.
- As potências do catálogo são valores típicos, comparados em 08/12/2026 com a tabela de estimativa de consumo da Eletrobras/Procel. Onde os aparelhos de hoje são mais fortes que os da tabela (chuveiro de 5.500 W, ferro, cafeteira, liquidificador), vale o valor atual. A etiqueta do aparelho vale mais que qualquer tabela. O resultado é estimativa.

## Família Fácil: o que segue e o que falta

Segue o Código do Projeto Fácil no nome, na voz, no idioma, nos dados no aparelho, na acessibilidade (WCAG 2.2 AA, claro e escuro, movimento reduzido), na publicação direto na `main` com testes e na fonte de texto (Atkinson Hyperlegible Next).

**Exceções ao padrão (à espera do Bruno):** o app não usa o Kit Fácil (`comum/`). Entrar no Kit exige mudar o próprio Kit (a lista da família, os testes comuns e a regra do Firestore que aceita as avaliações), o que mexe nos outros quatro apps e em produção. Por isso ficam de fora, por enquanto: a moldura do Kit, os Ajustes em guias, a avaliação e o relato de problema, a sincronização entre aparelhos, a abertura e o guia.
