# Taverna Sem Fim

RPG de texto. Cliques nas opções usam a narração própria (`public/motor.js`). Texto digitado e a descrição da aparência vão ao Gemini pelo `servidor.js`. Sem chave, sem cota ou com erro, a narração própria responde.

## Rodar

1. Instale o Node 18 ou mais novo.
2. Crie uma chave em https://aistudio.google.com/apikey
3. Nesta pasta:
   - Windows (PowerShell): `$env:GEMINI_API_KEY="sua-chave"; node servidor.js`
   - Mac/Linux: `GEMINI_API_KEY=sua-chave node servidor.js`
4. Abra http://localhost:3000

Nunca coloque a chave no código nem no GitHub.

## Hospedar (Render, por exemplo)

Web Service Node, comando de início `node servidor.js`, variável de ambiente `GEMINI_API_KEY`. Para trocar o modelo, use `GEMINI_MODEL`.

A mesa de dados (d4 a d100) fica no botão com o ícone de d20 e na tela inicial.

## Testar

`node teste.js`
