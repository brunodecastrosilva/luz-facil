# Metade da Laranja

Um desafio a dois: sem açúcar, sem delivery, lendo todo dia ou o que o casal inventar, de 3 dias a 4 semanas. Uma laranja grande mostra o desafio inteiro: metade de cada um, um gomo por dia. Nas metas, cada vez é uma laranja no caixote. App pessoal do Bruno, fora da família comercial do Projeto Fácil.

- `index.html`, `estilo.css`, `app.js`: a tela e as regras. `desafios.js`: os tipos de desafio, os períodos e as perguntas do dia. `metas.js`: as metas do casal. `movimento.js`: o motor de movimento (entrar, sair, deslizar, trocar de tela). `ideias.js`: o banco do dado de sugestões. `pote.js`: o pote de ideias e a vez de escolher. `nuvem.js`: o que os dois celulares dividem. `tema.js`: o modo claro e escuro. `sw.js`: abre sem internet.
- Sem conta e sem senha: o link do convite traz um segredo de 256 bits. Dele saem o endereço da sala no Firestore (coleção `laranja`) e a chave que embaralha os dados no aparelho. Quem tem o link entra; quem não tem não acha a sala.
- `firestore-laranja.txt`: o trecho da regra do banco. Publicar é colar no console do Firebase, com o "sim" do Bruno. A cópia oficial da regra inteira fica no repositório `conta-facil`.
- Sem `manifest`, de propósito: assim o ícone da tela de início do iPhone guarda o endereço com o segredo.

## Exceções ao padrão

- Sem o Kit Fácil, sem Ajustes, avaliação nem apoio: é um app para duas pessoas.
- Sincronização pelo Firestore em vez do gist: o par não precisa ter conta em lugar nenhum.
- Guarda: a sala é apagada pelo botão "Apagar tudo" ou na limpeza mensal do Firebase, 400 dias depois da última mudança.
