# UniAgenda — Organizador Acadêmico

Aplicativo desenvolvido como projeto acadêmico da disciplina **Programação para Dispositivos Móveis (DCT1111)**, do curso de Bacharelado em Sistemas de Informação da Universidade Federal do Rio Grande do Norte (UFRN), pelo grupo CodeClass.

## 📚 Sobre o projeto

O UniAgenda é um aplicativo de organização acadêmica desenvolvido para auxiliar estudantes universitários no gerenciamento de disciplinas, atividades, trabalhos, provas e prazos.

A proposta é centralizar as informações acadêmicas em um único ambiente, permitindo que o estudante acompanhe seus compromissos, visualize suas tarefas e organize sua rotina de estudos.

## 🎯 Objetivos

- Centralizar informações acadêmicas.
- Organizar atividades, trabalhos e avaliações.
- Facilitar o acompanhamento de prazos.
- Visualizar compromissos acadêmicos em um calendário.
- Acompanhar disciplinas, professores e tarefas.
- Melhorar a organização e o planejamento da rotina universitária.

## ✨ Funcionalidades implementadas

O protótipo contempla cinco telas principais:

- **Início:** apresenta um resumo acadêmico, a quantidade de atividades e as próximas entregas.
- **Calendário:** apresenta as atividades acadêmicas e os feriados nacionais consultados por uma API externa.
- **Tarefas:** permite consultar e gerenciar atividades, incluindo suas prioridades e seus status.
- **Disciplinas:** permite cadastrar, consultar, editar e excluir disciplinas, com informações como código, professor e carga horária.
- **Perfil:** apresenta as informações do estudante.

Além das telas, o aplicativo contempla:

- **Persistência local:** armazenamento de informações utilizando SQLite.
- **Operações CRUD:** cadastro, consulta, edição e exclusão de atividades e disciplinas.
- **API externa:** consulta de feriados nacionais por meio da BrasilAPI.
- **Notificações locais:** agendamento de notificações para lembretes de atividades.
- **Dados iniciais:** utilização de dados simulados para popular o banco de dados na inicialização.

## 🛠️ Tecnologias utilizadas

- [React Native](https://reactnative.dev/) — desenvolvimento de interfaces móveis.
- [Expo](https://expo.dev/) — ambiente e ferramentas para desenvolvimento.
- [TypeScript](https://www.typescriptlang.org/) — tipagem estática.
- [React Navigation](https://reactnavigation.org/) — navegação entre telas.
- [Expo Vector Icons](https://icons.expo.fyi/) — ícones da interface.
- [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/) — persistência local de dados.
- [Expo Notifications](https://docs.expo.dev/versions/latest/sdk/notifications/) — gerenciamento de notificações locais.
- [BrasilAPI](https://brasilapi.com.br/) — consulta de feriados nacionais.
- [React Native Web](https://necolas.github.io/react-native-web/) — suporte à execução no navegador.
- [Node.js](https://nodejs.org/) — ambiente de execução.
- npm — gerenciamento de dependências.

## 📱 Navegação

O aplicativo utiliza navegação por abas inferiores (*Bottom Tab Navigation*), com cinco seções principais:

| Tela | Descrição |
|---|---|
| Início | Resumo acadêmico e próximas atividades |
| Calendário | Atividades e feriados nacionais |
| Tarefas | Gerenciamento de atividades e seus status |
| Disciplinas | Gerenciamento de disciplinas e informações dos professores |
| Perfil | Informações do estudante |

## 📦 Modelagem de dados

O projeto utiliza modelos definidos em TypeScript para representar as entidades do sistema.

### Usuario

Representa o estudante que utiliza o aplicativo.

| Campo | Tipo |
|---|---|
| id | string |
| nome | string |
| email | string |
| instituicao | string |
| curso | string |
| periodo | number |

### Professor

Representa os professores associados às disciplinas.

| Campo | Tipo |
|---|---|
| id | string |
| nome | string |
| email | string |

### Disciplina

Representa uma disciplina acadêmica.

| Campo | Tipo |
|---|---|
| id | string |
| nome | string |
| codigo | string |
| professorId | string |
| sala | string |
| cor | string |
| cargaHoraria | number |

### Atividade

Representa trabalhos, provas, seminários e outras tarefas acadêmicas.

| Campo | Tipo |
|---|---|
| id | string |
| titulo | string |
| descricao | string |
| tipo | AtividadeTipo |
| disciplinaId | string |
| usuarioId | string |
| dataCriacao | string |
| dataEntrega | string |
| prioridade | Prioridade |
| status | AtividadeStatus |

### Lembrete

Representa um lembrete vinculado a uma atividade.

| Campo | Tipo |
|---|---|
| id | string |
| atividadeId | string |
| dataHora | string |
| mensagem | string |
| ativo | boolean |

### Tipos de dados

**AtividadeTipo**
- `TRABALHO`
- `PROVA`
- `SEMINARIO`
- `ATIVIDADE`
- `OUTRO`

**Prioridade**
- `BAIXA`
- `MEDIA`
- `ALTA`

**AtividadeStatus**
- `PENDENTE`
- `EM_ANDAMENTO`
- `CONCLUIDA`

## 💾 Persistência de dados

O UniAgenda utiliza SQLite para armazenar localmente as informações do estudante, professores, disciplinas, atividades e lembretes.

O banco de dados é inicializado quando o aplicativo é aberto. Nesse processo, os dados simulados definidos em `src/data/mockData.ts` são utilizados para realizar a carga inicial.

Após a inicialização, as operações de consulta, cadastro, edição e exclusão são realizadas por meio dos repositórios responsáveis pelo acesso ao banco de dados.

## 🌐 Integração com API externa

O aplicativo utiliza a **BrasilAPI** para consultar os feriados nacionais do ano atual.

As informações retornadas são apresentadas na tela de Calendário, demonstrando a integração do aplicativo com um serviço externo.

A consulta depende de conexão com a internet. Caso ocorra uma falha, o aplicativo apresenta uma mensagem informando que não foi possível carregar os feriados.

## 🔔 Notificações locais

O UniAgenda utiliza o módulo Expo Notifications para solicitar permissão e agendar notificações locais relacionadas às atividades acadêmicas.

Esse recurso permite demonstrar o funcionamento de lembretes diretamente no dispositivo, sem depender de um servidor de notificações remoto.

## 📂 Estrutura do projeto

```text
UniAgenda/
├── assets/
│   ├── fonts/
│   ├── icons/
│   └── images/
├── src/
│   ├── components/
│   ├── data/
│   │   └── mockData.ts
│   ├── database/
│   │   ├── database.ts
│   │   ├── seed.ts
│   │   └── repositories/
│   ├── models/
│   │   └── index.ts
│   ├── navigation/
│   │   └── AppNavigator.tsx
│   ├── screens/
│   ├── services/
│   │   ├── feriadosService.ts
│   │   └── notificacoesService.ts
│   ├── styles/
│   │   └── theme.ts
│   └── utils/
├── App.tsx
├── app.json
├── eas.json
├── package.json
└── README.md
```

## 🚀 Como executar o projeto

### Pré-requisitos

- Node.js versão 22.13.0 ou superior.
- npm.
- Git (opcional, para clonar o repositório).

**Para executar no celular:**
- Aplicativo [Expo Go](https://expo.dev/go) instalado em um dispositivo Android ou iOS.

**Para executar no computador:**
- Navegador atualizado, como Google Chrome, Microsoft Edge ou Firefox.

### 1. Instalação

Clone o repositório:

```bash
git clone https://github.com/Jadson-Hipolito/UniAgenda.git
```

Entre na pasta do projeto:

```bash
cd UniAgenda
```

Instale as dependências:

```bash
npm install
```

### 2. Executar no celular (Expo Go)

Para iniciar o servidor de desenvolvimento:

```bash
npx expo start --tunnel
```

Após a inicialização, um QR Code será exibido no terminal.

1. Abra o Expo Go no celular.
2. Escaneie o QR Code exibido.
3. Aguarde o carregamento do aplicativo.

> O parâmetro `--tunnel` facilita a conexão entre o servidor de desenvolvimento e o dispositivo móvel quando a conexão local (LAN) não funciona adequadamente.

### 3. Executar no navegador (Expo Web)

Para iniciar a versão Web:

```bash
npx expo start --web
```

O Expo iniciará o servidor Web e disponibilizará o aplicativo no navegador.

Caso a página não abra automaticamente, acesse o endereço indicado no terminal. Normalmente:

```text
http://localhost:8081
```

Se a porta estiver ocupada, utilize o endereço exibido no terminal.

> Algumas funcionalidades que dependem de recursos nativos do dispositivo, como SQLite e notificações, podem apresentar limitações na execução Web. Para testar todas as funcionalidades do protótipo, recomenda-se utilizar um dispositivo Android.

## 🧪 Dados iniciais

O projeto utiliza dados simulados definidos em `src/data/mockData.ts` para popular inicialmente o banco de dados.

Esses dados incluem:

- Um usuário.
- Professores.
- Disciplinas.
- Atividades acadêmicas.
- Lembretes.

Os dados iniciais permitem demonstrar o funcionamento do aplicativo sem exigir que o estudante cadastre todas as informações manualmente.

## 👥 Equipe — CodeClass

- Jadson Hipólito de Almeida
- Integrante 2
- Integrante 3
- Integrante 4

## 🎓 Informações acadêmicas

- **Instituição:** Universidade Federal do Rio Grande do Norte (UFRN)
- **Centro:** Centro de Ensino Superior do Seridó (CERES)
- **Curso:** Bacharelado em Sistemas de Informação
- **Disciplina:** Programação para Dispositivos Móveis (DCT1111)
- **Projeto:** UniAgenda — Organizador Acadêmico
- **Grupo:** CodeClass

## 📌 Status do projeto

O UniAgenda possui um protótipo funcional com navegação entre telas, modelagem de entidades, persistência local com SQLite, operações CRUD para atividades e disciplinas, integração com API externa e notificações locais.

O projeto foi desenvolvido para fins acadêmicos e utiliza armazenamento local, sem integração com um backend remoto.

---

Desenvolvido para fins acadêmicos pelo grupo **CodeClass**.