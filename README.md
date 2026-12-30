# Metade da Laranja

Sete dias sem açúcar, a dois. Cada pessoa tem uma metade da laranja; cada dia sem açúcar enche um gomo. App pessoal do Bruno, fora da família comercial do Projeto Fácil.

- `index.html`, `estilo.css`, `app.js`: a tela e as regras do desafio. `nuvem.js`: o que os dois celulares dividem. `sw.js`: abre sem internet.
- Sem conta e sem senha: o link do convite traz um segredo de 256 bits. Dele saem o endereço da sala no Firestore (coleção `laranja`) e a chave que embaralha os dados no aparelho. Quem tem o link entra; quem não tem não acha a sala.
- `firestore-laranja.txt`: o trecho da regra do banco. Publicar é colar no console do Firebase, com o "sim" do Bruno. A cópia oficial da regra inteira fica no repositório `conta-facil`.
- Sem `manifest`, de propósito: assim o ícone da tela de início do iPhone guarda o endereço com o segredo.

## Exceções ao padrão

- Sem o Kit Fácil, sem Ajustes, avaliação nem apoio: é um app para duas pessoas.
- Sincronização pelo Firestore em vez do gist: o par não precisa ter conta em lugar nenhum.
- Guarda: a sala é apagada pelo botão "Apagar o desafio" ou na limpeza mensal do Firebase, 90 dias depois da última mudança.
