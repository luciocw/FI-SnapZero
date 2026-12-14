# Plano de ação do Snap Zero

**Estado da versão 0.3.0** — Expresso, desafio diário e carreira completa jogáveis. Integração em revisão na rota `/games/snap-zero-arcade`. Galeria e comparação de decisões implementadas. As oito posições têm técnicas distintas com controles compartilhados. A prévia pública no GitHub Pages inclui Expresso e desafio diário. Faltam validação de sessão real, testes físicos, piloto e medições no provedor. Os prazos originais abaixo são estimativas. Caixas abertas incluem etapas parcialmente executadas.

### Ensaio de equilíbrio

Execute `node --import tsx scripts/balance.mjs`. Para cada modo e dilema, o script compara mil pares de carreiras com sementes de 1 a 1.000. Mantém as jogadas simuladas e troca somente a resposta ao dilema escolhido em todas as suas ocorrências. Os demais dilemas ficam na primeira opção. Valores médios da segunda opção menos a primeira.

| Modo | Dilema | Pontos | Títulos | Ganhos em milhões | Lesões |
| --- | --- | ---: | ---: | ---: | ---: |
| Expresso | Mentor | +2,25 | −0,006 | −1,064 | 0 |
| Expresso | Contrato | 0 | −0,038 | +3,214 | 0 |
| Expresso | Descanso | +2,85 | +0,004 | −1,378 | +0,363 |
| Completo | Mentor | +30,1 | +0,057 | −2,459 | 0 |
| Completo | Contrato | 0 | −0,061 | +16,900 | 0 |
| Completo | Descanso | +37,6 | −0,231 | −18,774 | +1,220 |

Nesta amostra, aceitar transferências melhora ganhos e reduz títulos em média. Forçar o retorno aumenta pontos e lesões. Verificar no piloto se essa consequência é perceptível. O p95 de cálculo do histórico completo ficou abaixo de 0,03 ms no Node local, excluindo interface e persistência. Medir novamente em celular.


## Decisões de produto

As 13 escolhas abaixo foram confirmadas em 14/12/2026.

| # | Tema | Decisão |
|---|---|---|
| 1 | Repositório | Manter FI-SnapZero público para facilitar a integração com a Fantasy Intel. |
| 2 | Nome oficial | Snap Zero |
| 3 | Franquias | Cidades e abreviações reais, cores inspiradas nas franquias e escudos originais. |
| 4 | Atletas | Todos fictícios, com atributos e estatísticas inspirados em dados reais. |
| 5 | Realismo | Estatísticas plausíveis, dificuldade equilibrada e espaço para surpresas. |
| 6 | Duração | Expresso em 5–10 minutos. Completo em 45–90 minutos com salvamento automático. |
| 7 | Controle | Ler a defesa e escolher rotas, alvos, direção e momento de agir nos lances decisivos. |
| 8 | Narrativa | Humor e situações absurdas frequentes nos bastidores, preservando a lógica esportiva em campo. |
| 9 | Arte | Pixel art esportiva com o Breakaway como referência e arte original para o Snap Zero. |
| 10 | Tela | Celular sempre na vertical, inclusive em campo. Interface adaptada ao desktop. |
| 11 | Idiomas | Português do Brasil, inglês e espanhol, com adaptação das piadas e dos diálogos. |
| 12 | Acesso | Expresso sem login. Completo exclusivo para quem entrar com uma conta gratuita da Fantasy Intel. |
| 13 | Custos | Jogo gratuito, sem anúncios, monetização ou gastos adicionais de infraestrutura. |



## O que queremos descobrir primeiro

Uma pessoa volta para jogar quando uma decisão fora de campo muda uma jogada que ela controla? Vamos testar essa ideia antes de produzir oito posições, dezenas de histórias e um ranking online.

A primeira versão jogável começa no vestiário. Um QB reserva tem uma sessão de treino livre. Pode treinar uma rota com o WR novato ou ensaiar uma saída de emergência com a linha. No último lance, a defesa pressiona. A primeira escolha melhora a sincronia da rota. A segunda dá mais tempo para encontrar outro alvo. O jogador lê o campo, escolhe para onde lançar e vê o resultado. No vestiário, o novato lembra o que aconteceu.

A tela final oferece **Jogar a outra escolha**. A defesa e as condições iniciais permanecem iguais para o jogador perceber o que mudou. Nenhuma opção garante o touchdown.

## Ordem de entrega

| Marco | O que a pessoa consegue fazer | Dependência | Esforço proposto¹ |
|---|---|---|---|
| M0 | Abrir a demonstração independente em um celular | Nenhuma | 2–3 dias |
| M1 | Viver o dilema, jogar o lance e comparar os desfechos | M0 | 5–8 dias |
| M2 | Criar um QB, jogar uma carreira curta e retomá-la | M1 validado | 8–12 dias |
| M3 | Jogar o desafio diário e enviar uma revanche por link | M2 | 5–8 dias |
| M4 | Testar a nova experiência dentro da Fantasy Intel | M3 | 4–7 dias |
| M5 | Jogar a carreira completa nas oito posições | M4 e testes com jogadores | Estimar após M2 |
| M6 | Disputar o ranking oficial com conta FI | M3 e validação de custo e integridade | Estimar após teste de infraestrutura |

¹ Dias de trabalho de uma pessoa em dedicação integral, com arte provisória até M2. São 24–38 dias até a primeira versão integrada, sem contar espera por participantes, produção artística final ou mudanças grandes de escopo. Reestimar no fim de M1 e M2. M5 e M6 podem avançar separadamente. O ranking não condiciona o lançamento da carreira local.

## M0 · Preparar o projeto independente

- [x] **SZ-01** Inventariar o que já existe no jogo anterior. Mapear regras, cenas, traduções, testes, versões de saves e chaves de armazenamento. Verificar direitos de publicação de cada item antes de incorporá-lo a este repositório público. Usar dados fictícios e arte original na demonstração.
- [x] **SZ-02** Criar um workspace TypeScript com aplicação de demonstração, motor puro, interface React e módulo de campo carregado sob demanda. Isolar armazenamento e integrações atrás de interfaces. Separar mais pacotes quando houver necessidade concreta.
- [x] **SZ-03** Configurar instalação reproduzível, verificação de tipos, testes Vitest, testes Playwright, build estático e documentação de execução. Registrar tamanho inicial dos arquivos e um perfil de dispositivo de referência.

**Aceite.** Uma instalação limpa gera a demonstração estática. O motor roda em testes sem navegador, React, PixiJS ou serviços externos. A demonstração abre sem conta ou credenciais. Cada entrega concluída recebe testes, atualização da documentação e commit publicado no repositório.

## M1 · Primeiro lance jogável

- [x] **SZ-04** Definir estado inicial, comandos válidos, eventos, resultado e versões de regras e conteúdo. Separar o sorteio do adversário dos sorteios narrativos. Registrar o instante de uma ação em passos fixos da simulação, independentemente da taxa de quadros.
- [x] **SZ-05** Criar a cena do treino e duas leituras defensivas. Mostrar riscos antes de decidir e explicar depois qual parte do resultado veio da preparação, da escolha em campo e da execução. Incluir uma reação cômica do novato que varie conforme o treino.
- [x] **SZ-06** Prototipar o campo em PixiJS 8 com rotas, movimentação, bola e câmera. Usar toque e teclado. Oferecer modo pausado, movimento reduzido e alvos identificáveis sem depender de cores. Comparar com SVG se o custo gráfico ou a compatibilidade prejudicarem a experiência. Testar pixel art e alvos de toque com o campo inteiro visível na vertical.
- [x] **SZ-07** Mostrar o desfecho, a reação do novato e a revanche. Salvar o ponto anterior ao treino e preservar o resultado original.

**Aceite técnico.** A mesma sequência de entradas produz o mesmo resultado em testes e navegador. A animação nunca decide o placar. Medir em Android intermediário e Safari no iPhone. Buscar 30 FPS sustentados no modo econômico e até 3 MB transferidos na primeira experiência. Registrar dispositivo, navegador, medição e desvios. Se faltar hardware, identificar a lacuna antes de declarar compatibilidade.

**Aceite com jogadores.** Observar cinco pessoas sem tutorial verbal. Meta inicial de quatro concluindo a experiência em até três minutos e três explicando o impacto do treino. Registrar quem espontaneamente tenta outro desfecho. Se a relação não ficar clara, ajustar a cena e repetir antes de expandir o conteúdo. Essa amostra orienta o desenho do jogo, sem comprovar retenção.

## M2 · Carreira curta e persistência

- [x] **SZ-08** Montar uma carreira de três temporadas com QB, duas origens, Draft, disputa de titularidade, proposta de contrato, consequências físicas, playoffs possíveis e aposentadoria. Simular o restante da liga por resultados agregados. Usar o Expresso como primeira carreira jogável. Simular os estados de visitante e de conta FI na demonstração para testar o acesso ao Completo.
- [x] **SZ-09** Dar memória ao novato, treinador e agente. Incluir uma consequência que reapareça na temporada seguinte e um desfecho digno de compartilhar mesmo sem título.
- [x] **SZ-10** Salvar automaticamente no IndexedDB após decisões confirmadas. Versionar snapshots e comandos. Tratar falta de espaço, dados inválidos, duas abas e atualização de versão. Permitir exportação e importação. Avisar que limpar o navegador pode apagar a carreira local.
- [ ] **SZ-11** Simular 1.000 carreiras reproduzíveis, verificar regras impossíveis, progressão, finais e dominância de escolhas. Medir a duração de cada temporada. Meta inicial de 100 ms no aparelho de referência. Usar Web Worker se o cálculo bloquear a interface.

**Aceite.** Concluir, fechar e retomar em cada fase sem duplicar decisões. Restaurar um arquivo exportado e reproduzir o resultado. Uma importação inválida preserva o save vigente. Jogar sem Sleeper, Supabase ou banco remoto. Testar a perda de conexão com os arquivos necessários já carregados.

## M3 · Retorno diário sem conta

- [x] **SZ-12** Criar sete desafios para uma semana piloto. Usar data de Brasília, versão e semente comuns. Guardar o melhor resultado local e permitir treino livre.
- [x] **SZ-13** Gerar card no dispositivo e link de revanche com cenário e versão, sem dados pessoais ou save completo. Validar o link e explicar quando uma versão antiga estiver indisponível. Identificar pontuações locais como não verificadas.
- [ ] **SZ-14** Criar galeria local de carreiras e permitir uma linha alternativa sem sobrescrever o original. Preparar textos em português, inglês e espanhol e verificar paridade das chaves. Testar se a piada do primeiro lance funciona nos três idiomas.

**Aceite.** Dois dispositivos abrem o mesmo cenário pelo link. Testar a virada do dia, troca de idioma e aparelho sem recurso de compartilhamento nativo. O desafio continua jogável se os serviços online falharem.

## M4 · Integração opcional com a Fantasy Intel

- [ ] **SZ-15** Publicar uma versão fixa do pacote, seguindo a integração do Breakaway. Expor montagem, desmontagem, idioma, tema, saída e compartilhamento. Deixar credenciais e decisões de autorização no servidor.
- [ ] **SZ-16** Integrar em uma rota de teste na FI, mantendo o jogo atual acessível. Isolar chaves de armazenamento. Com saves sintéticos antigos, validar migração em cópia. Se não houver equivalência, oferecer a conclusão da carreira na versão anterior. Integrar a sessão FI. Verificar que visitantes podem concluir o Expresso, que iniciar ou retomar o Completo exige login gratuito e que uma sessão expirada preserva o progresso até a reautenticação.
- [ ] **SZ-17** Testar build estático, navegação, áudio, memória após sair e carregamento sob demanda. Confirmar que outras páginas da FI não baixam o motor gráfico. Ensaiar retorno à versão anterior sem apagar saves novos.
- [ ] **SZ-18** Convidar um grupo piloto e observar por pelo menos uma semana. Usar as regras de consentimento da FI e eventos mínimos. Acompanhar início, fim, revanche, desafio concluído e retorno no dia seguinte e após sete dias. Evitar envio de nomes, decisões detalhadas ou saves.

**Decisão de expansão.** Medir conclusão entre quem iniciou, revanche entre quem terminou e retorno entre participantes com a janela de observação completa. Separar novos jogadores dos veteranos. Comparar com a versão anterior quando houver dados equivalentes. Se a maioria abandonar antes do primeiro lance, encurtar a entrada. Se concluir e não voltar, revisar a variedade dos desafios antes de investir no ranking.

## M5 · Carreira completa e lançamento

- [ ] **SZ-19** Expandir primeiro para WR e RB. Depois incluir TE, EDGE, CB, S e K. Cada posição ganha pelo menos uma decisão de campo própria, estatísticas, eventos específicos e testes de balanceamento.
- [ ] **SZ-20** Ampliar para 32 franquias, carreiras de 3 a 14 temporadas, contratos, rivalidades, lesões, prêmios e finais distintos. Permitir simular um lance. Validar modo expresso e modo completo.
- [ ] **SZ-21** Finalizar a direção visual, retratos e uniformes originais, Draft, mensagens, retrospectiva, áudio opcional e acessibilidade. Verificar os três idiomas e os limites de download novamente.
- [ ] **SZ-22** Fazer lançamento gradual. Manter o jogo anterior enquanto existirem carreiras sem caminho seguro de continuidade. Reverter a versão integrada se houver perda de progresso ou regressão nas demais páginas.

**Aceite.** Todas as posições chegam a um final em testes reproduzíveis. Validar pelo menos uma carreira manual por posição, retomada de save, navegação por teclado e toque e ausência de dependência online para a carreira. Publicar versão, notas e instruções de recuperação. Cronometrar os dois modos e verificar se o Completo retoma do último salvamento automático.

## M6 · Competição online opcional

- [ ] **SZ-23** Comparar Turso e D1 com dados sintéticos iguais, incluindo 300 mil resultados, consultas dos 100 melhores, gravação concorrente e expurgo. Turso é o candidato inicial. Manter D1 disponível para a FI. Medir latência mediana e p95 a partir do Brasil, CPU no Worker, leituras, escritas com índices, armazenamento e restauração. Conferir cotas vigentes e compartilhadas antes de escolher.
- [ ] **SZ-24** Usar a conta FI para validar identidade no servidor. Registrar uma tentativa oficial por conta e desafio. Recalcular o placar de um cenário curto a partir de comandos válidos. Testar envio repetido, simultâneo, incompleto e fora do prazo. O replay valida o resultado, mas não impede treino automatizado.
- [ ] **SZ-25** Medir o custo total no Worker, incluindo autenticação e validação. Com o limite gratuito de 10 ms de CPU por requisição como referência a reconfirmar, exigir margem em testes de carga. Se exceder, reduzir o cenário competitivo ou manter somente o desafio local.
- [ ] **SZ-26** Cumprir o [checklist de capacidade do ranking](../README.md#capacidade-do-ranking-online). Testar alertas, backup, recuperação, exclusão de conta e desligamento independente do ranking. Usar cache apenas de classificações públicas sem campos privados.

**Aceite.** Abrir o ranking somente após verificar consistência, custo, restauração e margem nas cotas da FI. Com o ranking indisponível, continuar a partida local e explicar se a tentativa oficial foi registrada. O objetivo é custo incremental zero dentro dos limites medidos.

## Fora da primeira entrega

Ligas privadas via Sleeper, sincronização de carreiras entre aparelhos, integração com indicadores proprietários de fantasy e um universo compartilhado precisam de decisões separadas. A carreira e a revanche devem funcionar sem essas integrações. A investigação de consultas do dashboard permanece no projeto da FI.
