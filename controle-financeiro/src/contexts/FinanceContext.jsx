import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react'
import { supabase } from '../lib/supabase'
import { deslocarMes, intervaloDoMes, mesAtual } from '../lib/format'
import { useAuth } from './AuthContext'

const FinanceContext = createContext(null)

/** Meses carregados para o gráfico de evolução (incluindo o mês selecionado). */
export const MESES_HISTORICO = 6

const CATEGORIAS_PADRAO = [
  { nome: 'Salário', tipo: 'entrada', cor: '#16a34a' },
  { nome: 'Freelance', tipo: 'entrada', cor: '#0d9488' },
  { nome: 'Investimentos', tipo: 'entrada', cor: '#2563eb' },
  { nome: 'Outras receitas', tipo: 'entrada', cor: '#64748b' },
  { nome: 'Moradia', tipo: 'saida', cor: '#dc2626' },
  { nome: 'Alimentação', tipo: 'saida', cor: '#ea580c' },
  { nome: 'Transporte', tipo: 'saida', cor: '#ca8a04' },
  { nome: 'Saúde', tipo: 'saida', cor: '#db2777' },
  { nome: 'Lazer', tipo: 'saida', cor: '#7c3aed' },
  { nome: 'Educação', tipo: 'saida', cor: '#0891b2' },
  { nome: 'Outras despesas', tipo: 'saida', cor: '#64748b' },
]

const estadoInicial = {
  mes: mesAtual(),
  transacoes: [], // últimos MESES_HISTORICO meses até `mes`
  categorias: [],
  carregando: true,
  erro: null,
}

function ordenar(lista) {
  return [...lista].sort((a, b) => b.data.localeCompare(a.data) || b.created_at.localeCompare(a.created_at))
}

function reducer(state, action) {
  switch (action.type) {
    case 'CARREGANDO':
      return { ...state, carregando: true, erro: null }
    case 'CARREGADO':
      return { ...state, carregando: false, transacoes: ordenar(action.transacoes), categorias: action.categorias }
    case 'ERRO':
      return { ...state, carregando: false, erro: action.erro }
    case 'DEFINIR_MES':
      return { ...state, mes: action.mes }
    case 'TRANSACAO_SALVA': {
      const outras = state.transacoes.filter((t) => t.id !== action.transacao.id)
      return { ...state, transacoes: ordenar([...outras, action.transacao]) }
    }
    case 'TRANSACAO_REMOVIDA':
      return { ...state, transacoes: state.transacoes.filter((t) => t.id !== action.id) }
    case 'CATEGORIA_SALVA': {
      const outras = state.categorias.filter((c) => c.id !== action.categoria.id)
      return { ...state, categorias: [...outras, action.categoria].sort((a, b) => a.nome.localeCompare(b.nome)) }
    }
    case 'CATEGORIA_REMOVIDA':
      return {
        ...state,
        categorias: state.categorias.filter((c) => c.id !== action.id),
        transacoes: state.transacoes.map((t) => (t.categoria_id === action.id ? { ...t, categoria_id: null } : t)),
      }
    case 'RESET':
      return { ...estadoInicial, mes: state.mes }
    default:
      return state
  }
}

const CAMPOS_TRANSACAO = 'id, descricao, valor, tipo, categoria_id, data, observacao, created_at'
const normalizar = (t) => ({ ...t, valor: Number(t.valor) })

export function FinanceProvider({ children }) {
  const { user } = useAuth()
  const [state, dispatch] = useReducer(reducer, estadoInicial)
  const { mes } = state

  const carregar = useCallback(async () => {
    if (!user) return
    dispatch({ type: 'CARREGANDO' })
    const inicio = intervaloDoMes(deslocarMes(mes, -(MESES_HISTORICO - 1))).inicio
    const { fim } = intervaloDoMes(mes)

    let { data: categorias, error: erroCat } = await supabase
      .from('categorias')
      .select('id, nome, tipo, cor')
      .order('nome')
    if (erroCat) return dispatch({ type: 'ERRO', erro: erroCat.message })

    // Primeiro acesso: cria categorias padrão para o usuário.
    if (categorias.length === 0) {
      const { data, error } = await supabase.from('categorias').insert(CATEGORIAS_PADRAO).select('id, nome, tipo, cor')
      if (error) return dispatch({ type: 'ERRO', erro: error.message })
      categorias = data.sort((a, b) => a.nome.localeCompare(b.nome))
    }

    const { data: transacoes, error } = await supabase
      .from('transacoes')
      .select(CAMPOS_TRANSACAO)
      .gte('data', inicio)
      .lte('data', fim)
    if (error) return dispatch({ type: 'ERRO', erro: error.message })

    dispatch({ type: 'CARREGADO', transacoes: transacoes.map(normalizar), categorias })
  }, [user, mes])

  useEffect(() => {
    if (user) carregar()
    else dispatch({ type: 'RESET' })
  }, [user, carregar])

  const salvarTransacao = useCallback(async ({ id, ...dados }) => {
    const query = id
      ? supabase.from('transacoes').update(dados).eq('id', id)
      : supabase.from('transacoes').insert(dados)
    const { data, error } = await query.select(CAMPOS_TRANSACAO).single()
    if (error) throw new Error(error.message)
    dispatch({ type: 'TRANSACAO_SALVA', transacao: normalizar(data) })
    return data
  }, [])

  const removerTransacao = useCallback(async (id) => {
    const { error } = await supabase.from('transacoes').delete().eq('id', id)
    if (error) throw new Error(error.message)
    dispatch({ type: 'TRANSACAO_REMOVIDA', id })
  }, [])

  const salvarCategoria = useCallback(async ({ id, ...dados }) => {
    const query = id
      ? supabase.from('categorias').update(dados).eq('id', id)
      : supabase.from('categorias').insert(dados)
    const { data, error } = await query.select('id, nome, tipo, cor').single()
    if (error) {
      if (error.code === '23505') throw new Error('Já existe uma categoria com esse nome e tipo.')
      throw new Error(error.message)
    }
    dispatch({ type: 'CATEGORIA_SALVA', categoria: data })
  }, [])

  const removerCategoria = useCallback(async (id) => {
    const { error } = await supabase.from('categorias').delete().eq('id', id)
    if (error) throw new Error(error.message)
    dispatch({ type: 'CATEGORIA_REMOVIDA', id })
  }, [])

  const definirMes = useCallback((novoMes) => dispatch({ type: 'DEFINIR_MES', mes: novoMes }), [])

  // Dados derivados
  const derivados = useMemo(() => {
    const doMes = state.transacoes.filter((t) => t.data.startsWith(mes))
    const entradas = doMes.filter((t) => t.tipo === 'entrada').reduce((s, t) => s + t.valor, 0)
    const saidas = doMes.filter((t) => t.tipo === 'saida').reduce((s, t) => s + t.valor, 0)
    const categoriaPorId = Object.fromEntries(state.categorias.map((c) => [c.id, c]))

    const historico = Array.from({ length: MESES_HISTORICO }, (_, i) => {
      const m = deslocarMes(mes, i - (MESES_HISTORICO - 1))
      const lista = state.transacoes.filter((t) => t.data.startsWith(m))
      return {
        mes: m,
        entradas: lista.filter((t) => t.tipo === 'entrada').reduce((s, t) => s + t.valor, 0),
        saidas: lista.filter((t) => t.tipo === 'saida').reduce((s, t) => s + t.valor, 0),
      }
    })

    return {
      transacoesDoMes: doMes,
      resumo: { entradas, saidas, saldo: entradas - saidas, quantidade: doMes.length },
      categoriaPorId,
      historico,
    }
  }, [state.transacoes, state.categorias, mes])

  const value = {
    ...state,
    ...derivados,
    definirMes,
    recarregar: carregar,
    salvarTransacao,
    removerTransacao,
    salvarCategoria,
    removerCategoria,
  }

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFinance() {
  const ctx = useContext(FinanceContext)
  if (!ctx) throw new Error('useFinance deve ser usado dentro de <FinanceProvider>')
  return ctx
}
