# Snap Zero

[Jogar no navegador](https://luciocw.github.io/FI-SnapZero/) · Expresso e desafio diário. O modo Completo exige sessão da Fantasy Intel.

Jogo de carreira em futebol americano da Fantasy Intel, em desenvolvimento. Pixel art esportiva, decisões em campo e histórias de vestiário bem-humoradas.

- **Expresso** · 3 temporadas, meta de 5–10 minutos, sem login.
- **Completo** · 8–14 temporadas, meta de 45–90 minutos, com salvamento automático e conta gratuita da Fantasy Intel.

Ambos os modos serão gratuitos e sem anúncios. [Ver as 13 decisões de produto](docs/plano-de-acao.md#decisões-de-produto).

[Plano de ação do novo Snap Zero](docs/plano-de-acao.md) · Etapas jogáveis, critérios de aceite e integração com a Fantasy Intel.

## Capacidade do ranking online

> [!WARNING]
> Acompanhar o armazenamento desde o primeiro teste do ranking. Incluir índices, perfis, conquistas e tentativas na medição. O histórico cresce mesmo quando a quantidade de jogadores diários fica estável.

Em SQLite local, 300 mil reservas e 300 mil resultados com índice ocuparam **35.241.984 bytes**. Com 10 mil partidas concluídas por dia e sem expurgo, a projeção linear é de **429 MB por ano**. Tentativas abandonadas aumentam o total. Ainda faltam perfis, conquistas e o consumo dos demais bancos. Em mil leituras locais do top 100, o p95 foi 0,134 ms. Medir no provedor antes de decidir, incluindo rede e autenticação.

O servidor experimental exige uma reserva prévia e aceita somente o primeiro resultado por dia e conta. Ele recalcula os pontos e usa a data de Brasília. Uma cópia local passou por restauração com conferência de integridade, desempate e reservas pendentes. Ainda é possível calcular entradas ideais a partir da semente pública. Validar o formato competitivo antes de habilitar prêmios ou classificação pública.

### Antes de abrir o ranking ao público

- [ ] Registrar o espaço utilizado, a cota disponível e o crescimento líquido semanal. Incluir o consumo dos outros bancos se a cota for compartilhada.
- [ ] Configurar e testar avisos em 60% e 80% da cota ou quando a tendência dos últimos 30 dias indicar esgotamento em menos de 60 dias. São limites iniciais propostos.
- [ ] Medir também as leituras e escritas por período, inclusive o custo dos índices e da consolidação.
- [ ] Definir a retenção dos detalhes. Antes de remover dados, validar o backup, testar a restauração e conferir se recordes e conquistas permanecem corretos.
- [ ] Testar a carreira local com o ranking indisponível.

Este aviso é documental. O monitoramento automático ainda depende da implantação do banco.

## Desenvolvimento

Node 24 e npm. Execute `npm ci`, depois `npm run dev`. Para validar, rode `npm test`, `npm run build` e `npm run e2e`. Instale o Chromium com `npx playwright install chromium` ou defina CHROMIUM_PATH para usar uma instalação local. O build estático fica em dist.

O primeiro alvo de teste é Chromium em 375 × 812 com toque e desktop. Validar também em Android intermediário e Safari no iPhone antes do lançamento.

## Continuidade

O simulador anterior guarda uma carreira JSON v3 e recordes por posição. As chaves fi_career_sim_v3 e fi_career_sim_best pertencem à versão anterior. Ela usa decisões anuais, cenas encadeadas, estatísticas por posição e três idiomas. Seus testes cobrem seleção, motor, persistência e paridade do conteúdo. A nova simulação implementa regras e cenas próprias. Manter a versão antiga disponível para concluir carreiras incompatíveis. Nenhum código ou ativo privado faz parte da distribuição.

### Protótipo jogável

Na tela inicial, selecione o Expresso ou o desafio diário. Escolha uma jogada no treino e observe o lado marcado com **!**. Escolha um dos dois botões quando a barra estiver no verde. No teclado, use 1 e 2. As setas ajustam o instante manualmente. Compare o desfecho repetindo com o outro treino.

O protótipo usa IndexedDB local, sem sincronização. Para levar uma carreira a outro dispositivo, exporte o JSON em Minhas carreiras. O modo completo depende do aplicativo anfitrião da FI. O relógio de jogo, o equilíbrio e a duração de cada modo ainda estão em teste.

## Distribuição

`npm run pack:game` cria o HTML autônomo em dist/Snap-Zero.html e o pacote de integração. A versão integrada carrega o HTML dentro de um iframe srcDoc na mesma origem. O anfitrião responde a `snap:ready` enviando `snap:session` com o escopo local e um booleano `member` ao carregar e a cada mudança de sessão. Nenhuma credencial atravessa essa interface. Trata-se de controle da experiência local, sem autoridade para validar resultados online.

Os desafios usam a data de Brasília. Links de revanche incluem a data ou a semente, a posição e a origem do Expresso, sem nome ou comandos. Compartilhe links a partir de uma página hospedada. Arquivos abertos por file:// funcionam localmente e seus endereços ficam restritos ao próprio dispositivo.

Nesta etapa a duração das carreiras é experimental. As posições compartilham controles de direção e tempo e oferecem técnicas próprias. O ranking oficial, a sincronização de saves, as medições em aparelhos físicos e a validação com jogadores continuam pendentes.

## Versão 0.2.0

- Em **Minhas carreiras**, abra o resumo de uma carreira encerrada e selecione uma temporada em **E se…**. A tabela compara o resultado original com a decisão oposta, mantendo as jogadas. A simulação alternativa não altera o arquivo.
- Em partidas de carreira, **Simular lance** usa a preparação escolhida e delega a execução ao motor. O desafio diário continua manual.
- A FI envia um identificador local derivado por SHA-256 em `scope` junto de `member`. Cada conta retoma seu próprio modo Completo. O Expresso e o desafio continuam compartilhados pelo navegador. Isso separa as telas de cada conta, sem criptografar os arquivos locais. Saves completos antigos sem identificação de dono ficam preservados na chave antiga, fora da galeria. Para transferi-los, use o JSON exportado pela versão de origem.
- Para o ensaio do ranking, execute `npm run bench`. O verificador e o SQL são locais. Nenhum servidor online recebe resultados.

## Versão 0.3.0

Nas carreiras, pressione **A** ou toque na ação especial quando a barra passar pelo dourado. Depois use **1** ou **2** no verde. Cada lance permite uma tentativa de técnica. Em modo manual, ajuste o cursor antes de cada ação. O desafio diário mantém as regras originais.

| Posição | Técnica | Efeito quando ativada |
| --- | --- | --- |
| QB | Finta de passe | Libera o alvo treinado |
| WR | Corte seco | Amplia a janela na rota profunda |
| RB | Mudança de direção | Preserva o treino ao trocar de lado |
| TE | Bloqueio duplo | Neutraliza a pressão no bloqueio |
| EDGE | Explosão no snap | Soma até 15 pontos percentuais à chance no início da janela |
| CB | Leitura do QB | Neutraliza a pressão na antecipação |
| S | Recuo | Amplia o limite para uma cobertura tardia |
| K | Ajuste ao vento | Compensa o desvio quando a força está a até seis unidades do centro |

Após uma transferência, o antigo clube volta no último lance de cada ano até a próxima troca. As manchetes reagem ao resultado. A retrospectiva inclui conquistas locais. O Hall da Fama exige dois títulos e pelo menos uma temporada com confiança de 85 ou mais.

O workflow de Pages testa e compila a cada push na main. A publicação contém apenas o build estático e não requer credenciais da FI. Os saves são locais por origem. Para levar o Expresso do Pages à FI, use exportação e importação de JSON.
