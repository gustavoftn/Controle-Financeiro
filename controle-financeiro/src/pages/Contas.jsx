import { useState } from 'react'
import { useFinance } from '../contexts/FinanceContext'
import { TIPOS_CONTA } from '../lib/contas'
import { formatarMoeda, lerValor } from '../lib/format'
import PageHeader from '../components/PageHeader'
import Icon from '../components/Icon'
import Modal from '../components/Modal'

const CORES = ['#2453d6', '#7c3aed', '#0d9488', '#16a34a', '#ea580c', '#dc2626', '#db2777', '#ca8a04', '#0891b2', '#334155']

function FormConta({ conta, onFechar }) {
  const { salvarConta } = useFinance()
  const [nome, setNome] = useState(conta?.nome ?? '')
  const [tipo, setTipo] = useState(conta?.tipo ?? 'corrente')
  const [saldoInicial, setSaldoInicial] = useState(conta ? conta.saldo_inicial.toFixed(2).replace('.', ',') : '0')
  const [cor, setCor] = useState(conta?.cor ?? CORES[0])
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    const texto = saldoInicial.trim()
    const negativo = texto.startsWith('-')
    const saldo = lerValor(negativo ? texto.slice(1) : texto || '0') * (negativo ? -1 : 1)
    if (!nome.trim()) return setErro('Informe o nome da conta.')
    if (Number.isNaN(saldo)) return setErro('Saldo inicial inválido.')
    setSalvando(true)
    try {
      await salvarConta({ id: conta?.id, nome: nome.trim(), tipo, cor, saldo_inicial: Math.round(saldo * 100) / 100 })
      onFechar()
    } catch (err) {
      setErro(err.message)
      setSalvando(false)
    }
  }

  return (
    <Modal titulo={conta ? 'Editar conta' : 'Nova conta'} onFechar={onFechar}>
      <form className="form" onSubmit={enviar}>
        <label>
          Nome
          <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={60}
            placeholder="Ex.: Nubank, Itaú, Carteira" autoFocus />
        </label>
        <div className="linha">
          <label>
            Tipo
            <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
              {Object.entries(TIPOS_CONTA).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
            </select>
          </label>
          <label>
            Saldo inicial (R$)
            <input inputMode="decimal" value={saldoInicial} onChange={(e) => setSaldoInicial(e.target.value)} />
          </label>
        </div>
        <p className="dica">
          O saldo inicial é quanto havia na conta antes do primeiro lançamento no app.
          Para cartão de crédito, use 0 ou o valor da fatura em aberto como negativo (ex.: -350).
        </p>
        <div className="cores" role="radiogroup" aria-label="Cor">
          {CORES.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={cor === c} aria-label={c}
              className={cor === c ? 'ativa' : ''} style={{ background: c }} onClick={() => setCor(c)} />
          ))}
        </div>
        {erro && <p className="alerta erro">{erro}</p>}
        <div className="form-acoes">
          <button type="button" className="btn btn-sec" onClick={onFechar}>Cancelar</button>
          <button className="btn btn-pri" disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar'}</button>
        </div>
      </form>
    </Modal>
  )
}

function CartaoConta({ conta, onEditar }) {
  const { saldos, salvarConta, removerConta, definirContaFiltro } = useFinance()
  const saldo = saldos[conta.id] ?? conta.saldo_inicial

  async function alternarArquivo() {
    try {
      await salvarConta({ id: conta.id, arquivada: !conta.arquivada })
    } catch (err) {
      alert(err.message)
    }
  }

  async function excluir() {
    if (!confirm(`Excluir a conta "${conta.nome}"?`)) return
    try {
      await removerConta(conta.id)
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className={`card conta ${conta.arquivada ? 'arquivada' : ''}`} style={{ '--cor-conta': conta.cor }}>
      <div className="conta-topo">
        <span className="conta-icone"><Icon nome="banco" /></span>
        <div>
          <strong>{conta.nome}</strong>
          <span className="muted">{TIPOS_CONTA[conta.tipo]}{conta.arquivada ? ' · arquivada' : ''}</span>
        </div>
      </div>
      <div className="conta-saldo">
        <span className="muted">Saldo atual</span>
        <strong className={`num ${saldo < 0 ? 'negativo' : ''}`}>{formatarMoeda(saldo)}</strong>
      </div>
      <div className="conta-acoes">
        <button className="link" onClick={() => definirContaFiltro(conta.id)}>Filtrar por esta conta</button>
        <span>
          <button className="btn-icone" onClick={onEditar} aria-label="Editar"><Icon nome="editar" /></button>
          <button className="btn-icone" onClick={alternarArquivo} aria-label={conta.arquivada ? 'Desarquivar' : 'Arquivar'}
            title={conta.arquivada ? 'Desarquivar' : 'Arquivar'}><Icon nome="arquivo" /></button>
          <button className="btn-icone perigo" onClick={excluir} aria-label="Excluir"><Icon nome="lixo" /></button>
        </span>
      </div>
    </div>
  )
}

export default function Contas() {
  const { contas, contasAtivas, saldoTotal, contaFiltro, contaPorId, definirContaFiltro } = useFinance()
  const [editando, setEditando] = useState(null) // null | 'nova' | conta

  return (
    <>
      <PageHeader titulo="Contas" subtitulo="Bancos, carteira, cartões e investimentos" comMes={false} />

      <section className="card total-contas">
        <div>
          <span className="muted">
            {contaFiltro === 'todas' ? `Saldo somado de ${contasAtivas.length} conta(s) ativa(s)` : `Saldo de ${contaPorId[contaFiltro]?.nome}`}
          </span>
          <strong className={`num ${saldoTotal < 0 ? 'negativo' : ''}`}>{formatarMoeda(saldoTotal)}</strong>
        </div>
        <div className="page-acoes">
          {contaFiltro !== 'todas' && (
            <button className="btn btn-sec" onClick={() => definirContaFiltro('todas')}>Ver todas</button>
          )}
          <button className="btn btn-pri" onClick={() => setEditando('nova')}><Icon nome="mais" /> Nova conta</button>
        </div>
      </section>

      <div className="grade-contas">
        {contas.map((c) => <CartaoConta key={c.id} conta={c} onEditar={() => setEditando(c)} />)}
      </div>

      {editando && <FormConta conta={editando === 'nova' ? null : editando} onFechar={() => setEditando(null)} />}
    </>
  )
}
