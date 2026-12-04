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

const CONTA_PADRAO = { nome: 'Conta principal', tipo: 'corrente', cor: '#2453d6' }

const estadoInicial = {
  mes: mesAtual(),
  contaFiltro: 'todas', // 'todas' ou id de uma conta
  transacoes: [], // últimos MESES_HISTORICO meses até `mes`
  categorias: [],
  contas: [],
  saldos: {}, // conta_id -> saldo atual (todo o histórico)
  carregando: true,
  erro: null,
}

function ordenar(lista) {
  return [...lista].sort((a, b) => b.data.localeCompare(a.data) || b.created_at.localeCompare(a.created_at))
}

const ordenarContas = (lista) =>
  [...lista].sort((a, b) => a.arquivada - b.arquivada || a.created_at.localeCompare(b.created_at))

function reducer(state, action) {
  switch (action.type) {
    case 'CARREGANDO':
      return { ...state, carregando: true, erro: null }
    case 'CARREGADO':
      return {
        ...state,
        carregando: false,
        transacoes: ordenar(action.transacoes),
        categorias: action.categorias,
        contas: action.contas,
        saldos: action.saldos,
        contaFiltro: action.contas.some((c) => c.id === state.contaFiltro) ? state.contaFiltro : 'todas',
      }
    case 'ERRO':
      return { ...state, carregando: false, erro: action.erro }
    case 'DEFINIR_MES':
      return { ...state, mes: action.mes }
    case 'DEFINIR_CONTA_FILTRO':
      return { ...state, contaFiltro: action.contaFiltro }
    case 'SALDOS':
      return { ...state, saldos: action.saldos }
    case 'CONTA_SALVA': {
      const outras = state.contas.filter((c) => c.id !== action.conta.id)
      return { ...state, contas: ordenarContas([...outras, action.conta]) }
    }
    case 'CONTA_REMOVIDA':
      return {
        ...state,
        contas: state.contas.filter((c) => c.id !== action.id),
        contaFiltro: state.contaFiltro === action.id ? 'todas' : state.contaFiltro,
      }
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
      return { ...estadoInicial, mes: state.mes, contaFiltro: 'todas' }
    default:
      return state
  }
}

const CAMPOS_TRANSACAO = 'id, descricao, valor, tipo, categoria_id, conta_id, data, observacao, created_at'
const CAMPOS_CONTA = 'id, nome, tipo, saldo_inicial, cor, arquivada, created_at'
const normalizar = (t) => ({ ...t, valor: Number(t.valor) })
const normalizarConta = (c) => ({ ...c, saldo_inicial: Number(c.saldo_inicial) })

async function buscarSaldos() {
  const { data, error } = await supabase.from('saldos_contas').select('conta_id, saldo_atual')
  if (error) throw new Error(error.message)
  return Object.fromEntries(data.map((s) => [s.conta_id, Number(s.saldo_atual)]))
}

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

    let { data: contas, error: erroContas } = await supabase.from('contas').select(CAMPOS_CONTA)
    if (erroContas) return dispatch({ type: 'ERRO', erro: erroContas.message })
    if (contas.length === 0) {
      const { data, error } = await supabase.from('contas').insert(CONTA_PADRAO).select(CAMPOS_CONTA)
      if (error) return dispatch({ type: 'ERRO', erro: error.message })
      contas = data
    }

    let saldos
    try {
      saldos = await buscarSaldos()
    } catch (err) {
      return dispatch({ type: 'ERRO', erro: err.message })
    }

    const { data: transacoes, error } = await supabase
      .from('transacoes')
      .select(CAMPOS_TRANSACAO)
      .gte('data', inicio)
      .lte('data', fim)
    if (error) return dispatch({ type: 'ERRO', erro: error.message })

    dispatch({
      type: 'CARREGADO',
      transacoes: transacoes.map(normalizar),
      categorias,
      contas: ordenarContas(contas.map(normalizarConta)),
      saldos,
    })
  }, [user, mes])

  useEffect(() => {
    if (user) carregar()
    else dispatch({ type: 'RESET' })
  }, [user, carregar])

  const atualizarSaldos = useCallback(async () => {
    try {
      dispatch({ type: 'SALDOS', saldos: await buscarSaldos() })
    } catch {
      // saldo é recalculado no próximo carregamento
    }
  }, [])

  const salvarTransacao = useCallback(async ({ id, ...dados }) => {
    const query = id
      ? supabase.from('transacoes').update(dados).eq('id', id)
      : supabase.from('transacoes').insert(dados)
    const { data, error } = await query.select(CAMPOS_TRANSACAO).single()
    if (error) throw new Error(error.message)
    dispatch({ type: 'TRANSACAO_SALVA', transacao: normalizar(data) })
    atualizarSaldos()
    return data
  }, [atualizarSaldos])

  const removerTransacao = useCallback(async (id) => {
    const { error } = await supabase.from('transacoes').delete().eq('id', id)
    if (error) throw new Error(error.message)
    dispatch({ type: 'TRANSACAO_REMOVIDA', id })
    atualizarSaldos()
  }, [atualizarSaldos])

  const salvarConta = useCallback(async ({ id, ...dados }) => {
    const query = id
      ? supabase.from('contas').update(dados).eq('id', id)
      : supabase.from('contas').insert(dados)
    const { data, error } = await query.select(CAMPOS_CONTA).single()
    if (error) {
      if (error.code === '23505') throw new Error('Já existe uma conta com esse nome.')
      throw new Error(error.message)
    }
    dispatch({ type: 'CONTA_SALVA', conta: normalizarConta(data) })
    atualizarSaldos()
  }, [atualizarSaldos])

  const removerConta = useCallback(async (id) => {
    const { error } = await supabase.from('contas').delete().eq('id', id)
    if (error) {
      if (error.code === '23503') {
        throw new Error('Esta conta tem lançamentos e não pode ser excluída. Você pode arquivá-la.')
      }
      throw new Error(error.message)
    }
    dispatch({ type: 'CONTA_REMOVIDA', id })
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
  const definirContaFiltro = useCallback(
    (contaFiltro) => dispatch({ type: 'DEFINIR_CONTA_FILTRO', contaFiltro }),
    [],
  )

  // Dados derivados
  const { contaFiltro } = state
  const derivados = useMemo(() => {
    const daConta = contaFiltro === 'todas'
      ? state.transacoes
      : state.transacoes.filter((t) => t.conta_id === contaFiltro)
    const doMes = daConta.filter((t) => t.data.startsWith(mes))
    const entradas = doMes.filter((t) => t.tipo === 'entrada').reduce((s, t) => s + t.valor, 0)
    const saidas = doMes.filter((t) => t.tipo === 'saida').reduce((s, t) => s + t.valor, 0)
    const categoriaPorId = Object.fromEntries(state.categorias.map((c) => [c.id, c]))
    const contaPorId = Object.fromEntries(state.contas.map((c) => [c.id, c]))
    const contasAtivas = state.contas.filter((c) => !c.arquivada)
    const saldoTotal = contaFiltro === 'todas'
      ? contasAtivas.reduce((s, c) => s + (state.saldos[c.id] ?? c.saldo_inicial), 0)
      : (state.saldos[contaFiltro] ?? 0)

    const historico = Array.from({ length: MESES_HISTORICO }, (_, i) => {
      const m = deslocarMes(mes, i - (MESES_HISTORICO - 1))
      const lista = daConta.filter((t) => t.data.startsWith(m))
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
      contaPorId,
      contasAtivas,
      saldoTotal,
      historico,
    }
  }, [state.transacoes, state.categorias, state.contas, state.saldos, contaFiltro, mes])

  const value = {
    ...state,
    ...derivados,
    definirMes,
    definirContaFiltro,
    recarregar: carregar,
    salvarTransacao,
    removerTransacao,
    salvarCategoria,
    removerCategoria,
    salvarConta,
    removerConta,
  }

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFinance() {
  const ctx = useContext(FinanceContext)
  if (!ctx) throw new Error('useFinance deve ser usado dentro de <FinanceProvider>')
  return ctx
}
