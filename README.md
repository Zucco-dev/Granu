<p align="center"><img src="icones/icone-192.png" width="96" alt="Ícone do Granu"></p>

# Granu

Controle de gastos pessoais. Você anota um gasto em segundos e vê quanto do mês ainda é seu.

**[Abrir o Granu](https://granuu.netlify.app)**

## O que ele faz

- **Anota em uma linha:** `45 mercado`, `uber 23,50 ontem`, `tênis 300 em 3x`, `+3200 salário`
- **Mostra quanto dá para gastar por dia** até o fim do mês
- **Contas fixas**, com aviso na tela das atrasadas e das que vencem logo
- **Limites** por categoria e categorias próprias
- **Metas de economia**, com quanto guardar por mês
- **Busca** em todos os meses e resumo de como foi cada mês
- **Importa extrato** em OFX ou CSV e exporta planilha
- **Instala no celular** e abre sem internet

Os dados ficam só no navegador de quem usa.

## Para desenvolver

O app é HTML, CSS e JavaScript, sem dependências. Para abrir, basta o `index.html`.

| Arquivo | O que tem |
|---|---|
| `js/core.js` | Regras de dinheiro, datas, contas, metas e importação |
| `js/store.js` | Onde os dados são salvos |
| `js/app.js` | Telas |
| `granu.js` | Gerado a partir da pasta `js`; não edite direto |

```bash
npm run montar   # gera o granu.js
npm test         # roda os testes (Node.js)
```
