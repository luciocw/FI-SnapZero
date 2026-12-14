# Snap Zero

Jogo de carreira em futebol americano da Fantasy Intel, em desenvolvimento. Pixel art esportiva, decisões em campo e histórias de vestiário bem-humoradas.

- **Expresso** · 5–10 minutos, sem login.
- **Completo** · 45–90 minutos, com salvamento automático e conta gratuita da Fantasy Intel.

Ambos os modos serão gratuitos e sem anúncios. [Ver as 13 decisões de produto](docs/plano-de-acao.md#decisões-de-produto).

[Plano de ação do novo Snap Zero](docs/plano-de-acao.md) · Etapas jogáveis, critérios de aceite e integração com a Fantasy Intel.

## Capacidade do ranking online

> [!WARNING]
> Acompanhar o armazenamento desde o primeiro teste do ranking. Incluir índices, perfis, conquistas e tentativas na medição. O histórico cresce mesmo quando a quantidade de jogadores diários fica estável.

No teste local com SQLite, 300 mil resultados fictícios ocuparam 20,26 MB, dos quais 9,97 MB eram do índice. Cada registro continha dia, ID de 16 bytes, pontuação e desempate. Com 10 mil resultados por dia, esse modelo simples acrescentaria cerca de 246 MB por ano sem expurgo. Medir novamente no provedor escolhido, com o esquema real.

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
