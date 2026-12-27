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

## Arquivos do jogo

- `public/motor.js`: regras, testes, lutas e retrato. `public/textos.js`: variações de narração.
- `public/inimigos.js`: golpes, drops e sprite de cada inimigo. Para mudar um drop, edite `[nome, raridade, tipo]`.
- `public/dado3d.js`: animação do d20.

## Voz

| Arquivo | O que tem |
| --- | --- |
| `public/voz.js` | Serviços sem tela: `useTextToSpeech`, `useSpeechToText`, `motorServidor`, `motorNavegador`, `normalizaRPG` |
| `public/voz-ui.js` | Componentes: `NarrationPlayer`, `AutoNarrateToggle`, `VoiceRecorderButton`, `VoiceSettingsModal`, `Aviso` |
| `servidor.js` | `GET/POST /api/voz` (fala) e `POST /api/transcribe` (WAV para texto) |

O primeiro provedor com chave é usado, e o seguinte entra se ele falhar. Sem nenhum, o navegador fala e ouve sozinho.

- Fala: ElevenLabs (`ELEVENLABS_API_KEY` e `ELEVENLABS_VOZ_EPICO`, `ELEVENLABS_VOZ_MISTERIOSO`, `ELEVENLABS_VOZ_CALMO` com os IDs das vozes), depois Gemini (`GEMINI_API_KEY`; modelo em `GEMINI_TTS`).
- Transcrição: Groq (`GROQ_API_KEY`), OpenAI (`OPENAI_API_KEY`), depois Gemini.
- Outro provedor: acrescente uma função em `FALAS` (texto, estilo -> `{ tipo, dados }`) ou em `OUVIDOS` (WAV -> texto). A tela não muda.
- A OpenAI anunciou o fim de `/audio/speech` para 6/1/2027, por isso ela não está em `FALAS`.

O microfone só funciona em HTTPS ou em localhost.

## Testar

`node teste.js`
