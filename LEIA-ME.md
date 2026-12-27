# Granu
Controle de gastos pessoais. Para usar, dê dois cliques em `index.html`. Não precisa instalar nada.

Os dados ficam no navegador usado. Abra sempre do mesmo jeito e no mesmo navegador.

Para mexer no código:
- `js/core.js`: regras de dinheiro, datas, contas e importação
- `js/store.js`: onde os dados são salvos (hoje, no navegador)
- `js/app.js`: telas
- `npm run montar`: junta tudo em `granu.js`, que é o arquivo que a página usa
- `npm test`: roda os testes

Para publicar: rode `npm run montar` e envie a pasta `publicar` para uma hospedagem com https.
