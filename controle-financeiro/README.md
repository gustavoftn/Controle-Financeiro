# Controladoria Financeira

Plataforma de controle financeiro pessoal com **React + Vite**, **Supabase** (autenticação + banco Postgres) e estado global via **Context API**.

## Funcionalidades

- **Login e cadastro** por e-mail e senha (Supabase Auth).
- **Controle por usuário**: cada pessoa vê e altera apenas os próprios dados, garantido no banco por *Row Level Security* (RLS).
- **Lançamentos de entradas e saídas** com descrição, valor, data, categoria e observação: criar, editar e excluir.
- **Painel** com entradas, saídas e saldo do mês, gráfico de evolução dos últimos 6 meses e gastos por categoria.
- **Filtros** por tipo, categoria e busca por texto; navegação entre meses.
- **Categorias personalizáveis** (nome e cor). Categorias padrão são criadas no primeiro acesso.
- Layout responsivo (desktop e celular).

## Estrutura

```
src/
  lib/supabase.js            cliente Supabase
  lib/format.js              moeda, datas e meses
  contexts/AuthContext.jsx   sessão do usuário (entrar, cadastrar, sair)
  contexts/FinanceContext.jsx estado financeiro (useReducer) + persistência no Supabase
  components/                Layout, formulário de lançamento, gráficos, tabela…
  pages/                     Login, Painel, Lançamentos, Categorias
supabase/migrations/         SQL das tabelas e políticas RLS
```

## Como rodar

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Crie o arquivo de ambiente (já aponta para o projeto Supabase `controle-financeiro`):
   ```bash
   cp .env.example .env.local
   ```
3. Inicie:
   ```bash
   npm run dev
   ```

### Usando outro projeto Supabase

Execute o SQL de `supabase/migrations/` no *SQL Editor* do seu projeto e troque `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` em `.env.local` (Project Settings → API).

> A chave *publishable* é pública por design; quem protege os dados são as políticas RLS.

## Banco de dados

| Tabela       | Campos principais                                                    |
|--------------|----------------------------------------------------------------------|
| `categorias` | `id`, `user_id`, `nome`, `tipo` (`entrada`/`saida`), `cor`           |
| `transacoes` | `id`, `user_id`, `descricao`, `valor`, `tipo`, `categoria_id`, `data`, `observacao` |

`user_id` é preenchido automaticamente com `auth.uid()`; as políticas RLS restringem leitura e escrita ao dono do registro e impedem usar categorias de outro usuário.
