import { useState } from 'react'
import { useFinance } from '../contexts/FinanceContext'
import { hojeISO, lerValor } from '../lib/format'
import Icon from './Icon'
import Modal from './Modal'

/**
 * transacao: lançamento existente (edição)
 * inicial: campos pré-preenchidos (ex.: vindos do áudio)
 * transcricao/onFalarDeNovo: quando o lançamento veio por voz
 */
export default function TransactionForm({ transacao, inicial, transcricao, onFalarDeNovo, onFechar }) {
  const { categorias, contas, contaFiltro, salvarTransacao } = useFinance()
  const contasAtivas = contas.filter((c) => !c.arquivada || c.id === transacao?.conta_id)
  const contaPadrao = contaFiltro !== 'todas' ? contaFiltro : contasAtivas[0]?.id ?? ''
  const base = transacao ?? inicial ?? {}

  const [form, setForm] = useState(() => ({
    tipo: base.tipo ?? 'saida',
    descricao: base.descricao ?? '',
    valor: base.valor != null ? Number(base.valor).toFixed(2).replace('.', ',') : '',
    data: base.data ?? hojeISO(),
    categoria_id: base.categoria_id ?? '',
    conta_id: base.conta_id ?? contaPadrao,
    observacao: base.observacao ?? '',
  }))
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  const categoriasDoTipo = categorias.filter((c) => c.tipo === form.tipo)
  const alterar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))
  const trocarTipo = (tipo) => setForm((f) => ({ ...f, tipo, categoria_id: '' }))

  async function enviar(e) {
    e.preventDefault()
    const valor = lerValor(form.valor)
    if (!form.descricao.trim()) return setErro('Informe uma descrição.')
    if (!(valor > 0)) return setErro('Informe um valor maior que zero.')
    if (!form.data) return setErro('Informe a data.')
    if (!form.conta_id) return setErro('Escolha a conta.')

    setSalvando(true)
    setErro('')
    try {
      await salvarTransacao({
        id: transacao?.id,
        tipo: form.tipo,
        descricao: form.descricao.trim(),
        valor: Math.round(valor * 100) / 100,
        data: form.data,
        categoria_id: form.categoria_id || null,
        conta_id: form.conta_id,
        observacao: form.observacao.trim() || null,
      })
      onFechar()
    } catch (err) {
      setErro(err.message)
      setSalvando(false)
    }
  }

  const titulo = transacao ? 'Editar lançamento' : transcricao ? 'Confira o lançamento' : 'Novo lançamento'

  return (
    <Modal titulo={titulo} onFechar={onFechar}>
      <form onSubmit={enviar} className="form">
        {transcricao && (
          <div className="transcricao">
            <Icon nome="microfone" tamanho={16} />
            <span>“{transcricao}”</span>
            {onFalarDeNovo && (
              <button type="button" className="link" onClick={onFalarDeNovo}>Falar de novo</button>
            )}
          </div>
        )}

        <div className="segmentado" role="radiogroup" aria-label="Tipo">
          <button type="button" role="radio" aria-checked={form.tipo === 'entrada'}
            className={form.tipo === 'entrada' ? 'ativo entrada' : ''} onClick={() => trocarTipo('entrada')}>
            Entrada
          </button>
          <button type="button" role="radio" aria-checked={form.tipo === 'saida'}
            className={form.tipo === 'saida' ? 'ativo saida' : ''} onClick={() => trocarTipo('saida')}>
            Saída
          </button>
        </div>

        <label>
          Descrição
          <input value={form.descricao} onChange={alterar('descricao')} maxLength={120}
            placeholder={form.tipo === 'entrada' ? 'Ex.: Salário de dezembro' : 'Ex.: Supermercado'}
            autoFocus={!transcricao} />
        </label>

        <div className="linha">
          <label>
            Valor (R$)
            <input inputMode="decimal" value={form.valor} onChange={alterar('valor')} placeholder="0,00" />
          </label>
          <label>
            Data
            <input type="date" value={form.data} onChange={alterar('data')} />
          </label>
        </div>

        <div className="linha">
          <label>
            Conta
            <select value={form.conta_id} onChange={alterar('conta_id')}>
              {contasAtivas.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </label>
          <label>
            Categoria
            <select value={form.categoria_id} onChange={alterar('categoria_id')}>
              <option value="">Sem categoria</option>
              {categoriasDoTipo.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </label>
        </div>

        <label>
          Observação <span className="opcional">(opcional)</span>
          <textarea rows={2} value={form.observacao} onChange={alterar('observacao')} />
        </label>

        {erro && <p className="alerta erro">{erro}</p>}

        <div className="form-acoes">
          <button type="button" className="btn btn-sec" onClick={onFechar}>Cancelar</button>
          <button type="submit" className="btn btn-pri" disabled={salvando}>
            {salvando ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
