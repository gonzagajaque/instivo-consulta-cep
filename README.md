# CEP Address Form - Instivo Test

Aplicação completa para cadastro de endereços usando a API ViaCEP, desenvolvida com Next.js (Web) e React Native/Expo (Mobile).

## O que é este projeto?

Este projeto utiliza uma estrutura de **monorepo**, onde múltiplos pacotes e aplicações compartilham o mesmo repositório. Isso permite:

- **Código compartilhado**: Lógica de negócio, tipos e validações no pacote `core` são reutilizados entre web e mobile
- **Desenvolvimento unificado**: Gerenciamento centralizado de dependências e scripts
- **Consistência**: Garante que web e mobile sempre usem as mesmas regras de validação e tipos

### Estrutura

```
.
├── packages/
│   └── core/              # Package compartilhado (tipos, validações, serviços)
├── apps/
│   ├── web/               # Aplicação Next.js
│   └── mobile/            # Aplicação React Native (Expo)
└── package.json          # Configuração do monorepo
```

## Principais Tecnologias

### Compartilhado (Core)
- **TypeScript** - Tipagem estática
- **Zod** - Validação de schemas
- **Axios** - Cliente HTTP para API ViaCEP

### Web
- **Next.js 14** - Framework React
- **Tailwind CSS** - Estilização
- **react-hook-form** - Gerenciamento de formulários
- **sonner** - Notificações toast

### Mobile
- **Expo SDK 54** - Framework React Native
- **react-hook-form** - Gerenciamento de formulários
- **AsyncStorage** - Armazenamento local
- **react-native-toast-message** - Notificações toast

## Pré-requisitos

- Node.js 18+
- Yarn 1.22+

## Instalação

```bash
# Instale as dependências de todos os workspaces
yarn install
```

## Como Rodar

### Web (Next.js)

```bash
yarn dev:web
```

A aplicação estará disponível em `http://localhost:3000`

### Mobile (Expo)

```bash
yarn dev:mobile
```

Depois, escaneie o QR code com o app Expo Go ou pressione:
- `i` para iOS Simulator
- `a` para Android Emulator

### Ambos (paralelo)

```bash
yarn dev
```

## Fluxo Principal

1. **Usuário digita CEP** → Máscara aplicada automaticamente (00000-000)
2. **Ao sair do campo (onBlur)** → Busca automática na API ViaCEP
3. **Endereço encontrado** → Campos preenchidos automaticamente
4. **Usuário completa/ajusta dados** → Validação em tempo real
5. **Salvar** → Endereço persistido (JSON no web, AsyncStorage no mobile)
6. **Lista atualizada** → Endereços salvos exibidos imediatamente

### Funcionalidades

- Busca automática de endereço por CEP
- Validação completa com Zod
- Formulário com todos os campos de endereço
- Lista de endereços cadastrados
- Persistência local (web: JSON, mobile: AsyncStorage)
- Interface responsiva e acessível
