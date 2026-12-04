# BancoXYZ

[English](../README.md) · [Español](README.es.md)

Um app bancário feito com React Native e Expo: entrar, ver o saldo, enviar ou agendar transferências e buscar na lista de transferências.

## Como executar o projeto

Requisitos: Node 24 (veja `.nvmrc`), e Xcode 27 para iOS ou JDK 17 com Android SDK 37 para Android.

```bash
npm install
npm run ios      # ou: npm run android
```

A primeira execução compila o app nativo; depois basta `npm start`. O app tem módulos nativos (Face ID, MMKV), por isso não roda no Expo Go.

Entre com `usuario@bancoxyz.com` / `BancoXYZ2026`. Só é possível transferir para destinatários conhecidos, como `052.341.876-08`. Os demais, e como provocar cada erro, estão em [mock-api.md](mock-api.md) (em inglês).

Para testar a biometria em um simulador: Features › Face ID › Enrolled no iOS, ou uma impressão digital nos ajustes do dispositivo e `adb emu finger touch 1` no Android.

### Testes e verificações

```bash
npm test                # Jest
npm run test:coverage   # falha abaixo de 80% na lógica
npm run typecheck
npm run lint
npm run format:check
```

580 testes com Jest e React Native Testing Library. Os testes de integração mostram as telas reais com o servidor simulado real em um SQLite em memória, e assim cobrem todo o caminho do toque até o banco de dados. A CI roda todas as verificações em cada pull request.

## Funcionalidades

- **Login** com e-mail e senha, e **desbloqueio com Face ID ou impressão digital** no iOS e no Android.
- **Bloqueio automático** (imediato, após 1 minuto ou após 5) que mantém o que você estava fazendo.
- **Saldo** que pode ser ocultado, em USD, BRL ou UYU.
- **Transferências** para agora ou para outra data, em qualquer uma das três moedas.
- **Movimentações** com busca por nome e filtros por valor e por **uma data ou um intervalo de datas**.
- **Idiomas:** espanhol (padrão), português (Brasil) e inglês.
- **Tema claro e escuro**, ou o do dispositivo.
- **Design totalmente novo**, feito para este projeto: o [canvas de design](https://claude.ai/artifact/C6ug1GkbP64UkJFrAPvTwT).
- **Aparência nativa em cada plataforma:** abas Liquid Glass no iOS e Material 3 no Android.
- **Acessível:** rótulos para leitores de tela, texto a 200% e movimento reduzido.

## Principais fluxos

Gravados no simulador de iOS e no emulador de Android. Os diálogos de digital do Android são capturas estáticas, porque a gravação de tela os mostra em preto.

### Login e desbloqueio

| iOS                                                                      | Android                                                                          |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| <img src="gifs/ios-auth.gif" alt="Login e desbloqueio, iOS" width="240"> | <img src="gifs/android-auth.gif" alt="Login e desbloqueio, Android" width="240"> |

### Transferências e filtros (iOS)

| Transferir agora                                                     | Agendar uma transferência                                                     | Filtrar as movimentações                                                   |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| <img src="gifs/ios-transfer.gif" alt="Transferir agora" width="240"> | <img src="gifs/ios-schedule.gif" alt="Agendar uma transferência" width="240"> | <img src="gifs/ios-filter.gif" alt="Filtrar as movimentações" width="240"> |

## Como é o app

As imagens de iOS são capturas do app em um simulador de iPhone 17, em espanhol e em dólares. As de Android e a tela de confirmação são mockups do [quadro de design](https://claude.ai/artifact/C6ug1GkbP64UkJFrAPvTwT), não capturas do app: mostram reais e não têm os seletores de moeda que o app acrescenta.

### Login e desbloqueio

| Tela        | iOS                                                                  | Android                                                                      |
| ----------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Login       | <img src="images/ios-login.png" alt="Login, iOS" width="240">        | <img src="images/android-login.png" alt="Login, Android" width="240">        |
| Desbloqueio | <img src="images/ios-unlock.png" alt="Desbloqueio, iOS" width="240"> | <img src="images/android-unlock.png" alt="Desbloqueio, Android" width="240"> |

### Início e saldo

| Tela   | iOS                                                           | Android                                                               |
| ------ | ------------------------------------------------------------- | --------------------------------------------------------------------- |
| Início | <img src="images/ios-home.png" alt="Início, iOS" width="240"> | <img src="images/android-home.png" alt="Início, Android" width="240"> |

### Transferências

| Tela                              | iOS                                                                           | Android                                                                               |
| --------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Nova transferência                | <img src="images/ios-transfer.png" alt="Nova transferência, iOS" width="240"> | <img src="images/android-transfer.png" alt="Nova transferência, Android" width="240"> |
| Seletor de data                   | <img src="images/ios-datepicker.png" alt="Seletor de data, iOS" width="240">  | <img src="images/android-datepicker.png" alt="Seletor de data, Android" width="240">  |
| Confirmação (as duas plataformas) | <img src="images/shared-success.png" alt="Confirmação" width="240">           |                                                                                       |

### Movimentações e filtros

| Tela          | iOS                                                                       | Android                                                                           |
| ------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Movimentações | <img src="images/ios-movements.png" alt="Movimentações, iOS" width="240"> | <img src="images/android-movements.png" alt="Movimentações, Android" width="240"> |
| Filtros       | <img src="images/ios-filters.png" alt="Filtros, iOS" width="240">         | <img src="images/android-filters.png" alt="Filtros, Android" width="240">         |

### Ajustes

| Tela    | iOS                                                                | Android                                                                    |
| ------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Ajustes | <img src="images/ios-settings.png" alt="Ajustes, iOS" width="240"> | <img src="images/android-settings.png" alt="Ajustes, Android" width="240"> |

### Tema escuro

| Tela                  | iOS                                                                                    | Android                                                                                        |
| --------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Início, escuro        | <img src="images/ios-home-dark.png" alt="Início, escuro, iOS" width="240">             | <img src="images/android-home-dark.png" alt="Início, escuro, Android" width="240">             |
| Movimentações, escuro | <img src="images/ios-movements-dark.png" alt="Movimentações, escuro, iOS" width="240"> | <img src="images/android-movements-dark.png" alt="Movimentações, escuro, Android" width="240"> |

## Stack

| Área               | Escolha                                                                          |
| ------------------ | -------------------------------------------------------------------------------- |
| App                | React Native 0.88, React 19, Expo SDK 58 (development build), TypeScript estrito |
| Navegação          | Expo Router com abas nativas                                                     |
| Estado do servidor | TanStack Query                                                                   |
| Estado do cliente  | Zustand, com Immer para os filtros                                               |
| Formulários        | React Hook Form e Zod                                                            |
| Estilos            | Uniwind (Tailwind CSS 4), Expo UI para os controles nativos, Reanimated          |
| Listas             | FlashList                                                                        |
| Segurança          | expo-secure-store, expo-local-authentication                                     |
| Preferências       | MMKV                                                                             |
| Idiomas            | i18next, expo-localization                                                       |
| Servidor simulado  | SQLite (expo-sqlite) e Drizzle                                                   |
| Testes             | Jest, React Native Testing Library, better-sqlite3                               |
| Qualidade          | ESLint, Prettier, Husky, lint-staged, GitHub Actions                             |

## Estrutura

<img src="images/architecture.png" alt="Arquitetura em camadas: as rotas em src/app importam as funcionalidades em src/features, que importam as entidades em src/entities, que importam o código comum em src/shared. src/api.ts liga um Transport ao servidor simulado e ao seu banco SQLite." width="100%">

Feature-Sliced Design, em quatro camadas: `app` (rotas), `features` (auth, home, movements, transfers, settings), `entities` (session, balance, transfer) e `shared`. O código importa apenas das camadas abaixo da sua, nunca de outro slice da mesma camada, e apenas pelo `index.ts` de cada slice. O que duas funcionalidades usam, como a sessão, a consulta e o cartão do saldo ou a linha de uma transferência, fica em uma entidade; o que só uma usa fica nela. O ESLint garante essas regras.

## Decisões

- **Um servidor simulado dentro do app.** A API do desafio roda atrás de um `HttpClient`, em seu próprio SQLite. Nada fora de `src/mock-server` pode ler esse banco, e usar uma API real é trocar um transporte.
- **Sem paginação nas transferências.** `/transferlist` não oferece suporte, então está fora do escopo do projeto. Os filtros rodam em memória e o FlashList desenha apenas as linhas visíveis.
- **Um acréscimo ao contrato:** cada transferência da lista tem um `id`, necessário para a tela de detalhe e para as chaves da lista.
- **O estado é separado por tipo.** TanStack Query guarda o que vem da API, Zustand guarda a sessão, as preferências e os filtros, e `useState` guarda o resto.
- **Dinheiro em centavos inteiros**, com decimais apenas na API. A conta é em USD e a moeda preferida só muda como os valores aparecem. As cotações são fixas, para que os resultados possam ser repetidos.
- **As datas são dias locais** (`YYYY-MM-DD`), nunca interpretadas como UTC, o que as moveria um dia na América do Sul. Os testes também passam nos fusos horários de Auckland e Montevidéu.
- **Uma data ou um intervalo.** O filtro tem os dois modos, com o seletor de data de cada plataforma e opções rápidas para hoje, os últimos 7 dias e este mês.
- **Transferências agendadas são debitadas no seu dia.** Se o saldo não for suficiente nesse dia, não são executadas e saem da lista.
- **Transferências nunca são repetidas automaticamente.** A API não tem chave de idempotência, e uma repetição poderia pagar duas vezes. Se uma resposta se perde, a lista é lida de novo.
- **Biometria sem o PIN do dispositivo.** Ativada, o token fica no Keychain ou no Keystore, só neste dispositivo. Desativada, fica na memória e um bloqueio encerra a sessão.
- **O bloqueio cobre tudo, inclusive os modais**, por isso uma transferência pela metade continua lá após desbloquear. Entrar com outro usuário a apaga.
- **Espanhol por padrão.** O app começa no idioma do dispositivo se for espanhol, português ou inglês, e caso contrário em espanhol. As chaves de tradução têm tipos, e um teste verifica que cada idioma tem todas.
- **Os temas são tokens.** Um só conjunto de nomes com valores por plataforma e tema, para que os componentes não tenham condições de tema.
- **Um código, duas aparências.** Os componentes seguem as convenções de cada plataforma. A navegação, os seletores de data, os interruptores e os controles segmentados são nativos.
- **Um formatador de dinheiro próprio.** `Intl` escreve `1250,00 BRL` em espanhol, e o design precisa de `R$ 1.250,00`.

### Segurança

O guia foi o [OWASP MASVS](https://mas.owasp.org/MASVS/):

- **Armazenamento:** o token só no Keychain ou no Keystore, ou na memória. Nada sensível em preferências ou logs, e sem backup do Android.
- **Autenticação:** bloqueio, tentativas de login limitadas e erros que não revelam quais e-mails existem. Sair apaga o token, os dados em cache, os filtros e a escolha de biometria.
- **Código:** Zod verifica cada resposta da API e cada formulário, o repositório não tem segredos e a CI roda `npm audit`.

Limites conhecidos: a verificação biométrica não detecta digitais ou rostos cadastrados depois (um token ligado a uma chave detectaria); o servidor não pode revogar um token; o banco simulado, com dados inventados, não é criptografado; e não há tela de privacidade no seletor de apps, bloqueio de capturas nem detecção de root.

## O que eu faria com mais tempo

- **Layouts responsivos** para paisagem e tablets. Estão desenhados e ainda não construídos; o app é apenas em retrato. O plano para uma branch `feature/responsive`:
  - Um hook `useBreakpoint`, com cortes em 600 e 840.
  - Orientação paisagem nos celulares.
  - Um trilho de navegação próprio no Android e uma barra lateral no iPad.
  - Em telas largas, as movimentações como lista ao lado do detalhe, com um painel de filtros que aplica na hora.
  - Formulários apresentados como folhas.
- **Um token ligado a uma chave**, que deixa de valer quando uma nova biometria é cadastrada.
- **As lacunas de segurança acima:** tela de privacidade, bloqueio de capturas, detecção de root e certificate pinning com uma API real.
- **Paginação**, quando a API oferecer suporte, junto com filtros no servidor.
- **Uma chave de idempotência** para as transferências, para repetir com segurança, e uma forma de cancelar as agendadas.
- **Cotações ao vivo**, com a cotação confirmada antes de enviar.
- **Refresh tokens**, e notificações push quando uma transferência agendada é executada ou falha.
- **Testes de ponta a ponta** com Maestro nas duas plataformas, e testes de regressão visual.
- **Monitoramento de erros**, e builds assinados entregues pela CI.

## Como usei IA

- **Plan mode:** embora SDD (Spec-Driven Development) seja minha metodologia preferida para projetos AI-first, escolhi o plan mode no **Claude** porque era mais que suficiente para o tamanho deste projeto.
- **Claude-interview** para cobrir os casos extremos, refinar as especificações iniciais e resolver ambiguidades e contradições: o que "hoje" significa para uma transferência, qual saldo limita uma agendada, quando o app bloqueia ou o que a lista faz sem paginação. Terminou em um plano detalhado com as decisões, as regras para as lacunas e as branches a construir passo a passo.
- **Prompting:** listei todas as funcionalidades que o projeto teria, além do desafio: desbloqueio com Face ID ou impressão digital no Android e no iOS, filtro por data ou intervalo, Jest, um design totalmente novo, paginação (descartada, porque a API não oferece suporte), três idiomas, tema escuro e a stack. Destaco o uso da terminologia correta para acionar skills.
- **Git:** tenho uma skill que define como o Gitflow é aplicado: uma branch por funcionalidade, o formato das mensagens e commits de mudanças modulares e funcionais. Assim a implementação passo a passo planejada antes fica registrada com o **claude-code**. Ao fim de cada branch ele para, informa o que verificou e o que não verificou, e eu decido se abro um pull request ou faço o merge.
- **Skills:** a de Gitflow acima. As regras de arquitetura, qualidade de código e testes fizeram parte do plano.
- **Verificação:** antes de cada commit, tipos, lint, formatação e testes. Antes de cada pull request com telas, o app em um simulador de iOS e um emulador de Android em comparação com o design.
