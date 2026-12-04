import { useState } from 'react'
import { useFinance } from '../contexts/FinanceContext'
import { hojeISO } from '../lib/format'
import Modal from './Modal'

export default function TransactionForm({ transacao, onFechar }) {
  const { categorias, salvarTransacao } = useFinance()
  const [form, setForm] = useState(() => ({
    tipo: transacao?.tipo ?? 'saida',
    descricao: transacao?.descricao ?? '',
    valor: transacao ? String(transacao.valor) : '',
    data: transacao?.data ?? hojeISO(),
    categoria_id: transacao?.categoria_id ?? '',
    observacao: transacao?.observacao ?? '',
  }))
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  const categoriasDoTipo = categorias.filter((c) => c.tipo === form.tipo)
  const alterar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))
  const trocarTipo = (tipo) => setForm((f) => ({ ...f, tipo, categoria_id: '' }))

  async function enviar(e) {
    e.preventDefault()
    const valor = Number(String(form.valor).replace(',', '.'))
    if (!form.descricao.trim()) return setErro('Informe uma descrição.')
    if (!(valor > 0)) return setErro('Informe um valor maior que zero.')
    if (!form.data) return setErro('Informe a data.')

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
        observacao: form.observacao.trim() || null,
      })
      onFechar()
    } catch (err) {
      setErro(err.message)
      setSalvando(false)
    }
  }

  return (
    <Modal titulo={transacao ? 'Editar lançamento' : 'Novo lançamento'} onFechar={onFechar}>
      <form onSubmit={enviar} className="form">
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
            placeholder={form.tipo === 'entrada' ? 'Ex.: Salário de dezembro' : 'Ex.: Supermercado'} autoFocus />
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

        <label>
          Categoria
          <select value={form.categoria_id} onChange={alterar('categoria_id')}>
            <option value="">Sem categoria</option>
            {categoriasDoTipo.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </label>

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
