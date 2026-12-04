import { useEffect, useRef, useState } from 'react'
import { useFinance } from '../contexts/FinanceContext'
import { interpretarFrase } from '../lib/voz'
import { ouvir } from '../lib/reconhecimentoVoz'
import Icon from './Icon'
import Modal from './Modal'
import TransactionForm from './TransactionForm'

const EXEMPLOS = [
  'Gastei 50 reais no mercado ontem',
  'Recebi 3 mil de salário',
  'Paguei 120,50 de luz no Nubank',
]

export default function LancamentoPorVoz({ onFechar }) {
  const { categorias, contas, contaFiltro } = useFinance()
  const [etapa, setEtapa] = useState('ouvindo') // ouvindo | conferir
  const [parcial, setParcial] = useState('')
  const [erro, setErro] = useState('')
  const [frase, setFrase] = useState('')
  const [tentativa, setTentativa] = useState(0)
  const escutaRef = useRef(null)

  useEffect(() => {
    if (etapa !== 'ouvindo') return
    const escuta = ouvir({
      onParcial: setParcial,
      onFinal: (texto) => { setFrase(texto); setEtapa('conferir') },
      onErro: setErro,
    })
    escutaRef.current = escuta
    return () => escuta.cancelar()
  }, [etapa, tentativa])

  function falarDeNovo() {
    setParcial('')
    setErro('')
    setEtapa('ouvindo')
    setTentativa((n) => n + 1)
  }

  if (etapa === 'conferir') {
    const campos = interpretarFrase(frase, { categorias, contas })
    if (!campos.conta_id && contaFiltro !== 'todas') campos.conta_id = contaFiltro
    return (
      <TransactionForm inicial={campos} transcricao={frase} onFalarDeNovo={falarDeNovo} onFechar={onFechar} />
    )
  }

  return (
    <Modal titulo="Lançar por voz" onFechar={onFechar}>
      <div className="voz">
        <button type="button" className={`voz-mic ${erro ? '' : 'ouvindo'}`}
          onClick={erro ? falarDeNovo : () => escutaRef.current?.parar()}
          aria-label={erro ? 'Tentar de novo' : 'Parar de ouvir'}>
          <Icon nome="microfone" tamanho={34} />
        </button>

        {erro ? (
          <>
            <p className="alerta erro">{erro}</p>
            <button className="btn btn-sec" onClick={falarDeNovo}>Tentar de novo</button>
          </>
        ) : (
          <>
            <p className="voz-status">{parcial ? `“${parcial}”` : 'Ouvindo… fale o lançamento'}</p>
            <div className="voz-exemplos">
              <span>Exemplos:</span>
              {EXEMPLOS.map((e) => <em key={e}>“{e}”</em>)}
            </div>
          </>
        )}
      </div>
    </Modal>
  )
}
