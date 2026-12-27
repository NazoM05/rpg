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

## Como a IA mexe no jogo

1. O jogo manda a ação e o estado da ficha (vida, inventário, missões, conhecidos, relógios, tensão).
2. O Gemini devolve dois finais, sucesso e falha, cada um com narração, 3 escolhas e `delta`. Ele não vê o dado.
3. O servidor confere o JSON. Se estiver errado, pede de novo uma vez, dizendo o motivo.
4. O jogo confere de novo, rola o d20 e aplica só o `delta` do final que aconteceu. Falha nunca dá prêmio.
5. Se a segunda resposta também vier errada, aparece só a narração e a ficha não muda.

## Hospedar (Render, por exemplo)

Web Service Node, comando de início `node servidor.js`, variável de ambiente `GEMINI_API_KEY`. Para trocar o modelo, use `GEMINI_MODEL`.

A mesa de dados (d4 a d100) fica no botão com o ícone de d20 e na tela inicial.

## Arquivos do jogo

- `public/motor.js`: regras, testes, lutas e retrato. `public/textos.js`: variações de narração.
- `public/inimigos.js`: golpes, drops e sprite de cada inimigo. Para mudar um drop, edite `[nome, raridade, tipo]`.
- `public/inimigos.webp`: pixel art dos inimigos e chefes, gerada por `python3 ferramentas/pixel.py` a partir dos campos `s`. Criou, mudou ou trocou a ordem de um desenho: rode de novo. O navegador pode guardar a imagem antiga por até 7 dias.
- `public/combate.js`: combate por turnos (iniciativa, CA, rodadas, condições, comportamento do inimigo, fuga, vitória e derrota). O estado fica em `s.cena.cb`; luta salva sem ele termina na conversa. `public/combate-ui.js` e `public/combate.css`: a tela. Botões usam o texto pronto; ação escrita na luta é resolvida pelo código e só depois narrada pelo Gemini (`/api/luta`), que recebe o desfecho pronto. Narração com número é recusada.
- `public/anima.js`: animações do inimigo na luta. Cada chefe tem respiração, ataque e golpe especial próprios em `ANIMA_CHEFE`; os comuns usam `ANIMA_COMUM`.
- `public/chefes.js`: chefes de cada mundo, com regra própria, golpe especial, segunda fase, drops e desenho. A regra roda em `motor.js`. Chefe novo: ficha em `CHEFES` e `INIMIGOS`, nome em `CHEFES_MUNDO` e marcas em `GOLPES`. O desenho pode ser um `.webp` com fundo transparente.
- `public/dado3d.js`: animação do d20.
- `public/estado.js`: esquema fixo da resposta do Gemini, validação e aplicação na ficha. Usado pelo servidor e pelo navegador.
- `public/classes.js`: classes, vida, carga, tipos de item e o que cada classe soma ou perde nos testes.
- `public/mundos.js`: mundos novos e personagens prontos. `public/memoria.js`: cartões, memória em camadas, busca e diário de sessão.
- `public/golpes.js`: marca de cada golpe dos inimigos e desenho das armas do herói. Inimigo novo: some uma linha em `GOLPES`.
- `public/palco.js`: arte dos lugares e som ambiente, gerados no aparelho.
- `public/campanha.js`: formato da campanha salva, migração, desfazer, escolhas, limites, resumo, diário e importar/exportar.
- `public/sw.js` e `public/manifest.webmanifest`: instalação e uso sem rede. Arquivo novo em `public/` entra sozinho no servidor; para abrir sem rede, some à lista do `sw.js`.

## Voz

| Arquivo | O que tem |
| --- | --- |
| `public/voz.js` | Serviços sem tela: `useTextToSpeech`, `useSpeechToText`, `motorServidor`, `motorNavegador`, `normalizaRPG` |
| `public/voz-ui.js` | Componentes: `NarrationPlayer`, `AutoNarrateToggle`, `VoiceRecorderButton`, `VoiceSettingsModal`, `Aviso` |
| `servidor.js` | `GET/POST /api/voz` (fala) e `POST /api/transcribe` (WAV para texto) |

O primeiro provedor com chave é usado, e o seguinte entra se ele falhar. Sem nenhum, o navegador fala e ouve sozinho.

- Azure (voz neural, 500 mil caracteres grátis por mês no plano F0): crie um recurso Speech, plano F0, e defina `AZURE_SPEECH_KEY` e `AZURE_SPEECH_REGION` (ex.: `brazilsouth`).
- Gemini: `GEMINI_TTS` aceita vários modelos separados por vírgula. Cada um tem cota própria, e o esgotado descansa até a hora informada pelo Google.
- Fala: ElevenLabs (`ELEVENLABS_API_KEY` e `ELEVENLABS_VOZ_EPICO`, `ELEVENLABS_VOZ_MISTERIOSO`, `ELEVENLABS_VOZ_CALMO` com os IDs das vozes), depois Azure e Gemini (`GEMINI_API_KEY`).
- Transcrição: Groq (`GROQ_API_KEY`), OpenAI (`OPENAI_API_KEY`), depois Gemini.
- Outro provedor: acrescente uma função em `FALAS` (texto, estilo -> `{ tipo, dados }`) ou em `OUVIDOS` (WAV -> texto). A tela não muda.
- A OpenAI anunciou o fim de `/audio/speech` para 6/1/2027, por isso ela não está em `FALAS`.

O microfone só funciona em HTTPS ou em localhost.

## Testar

`npm test` roda as regras. `python3 testes/tela.py` abre o jogo em um Chrome de celular com um Gemini falso (precisa do Playwright).
