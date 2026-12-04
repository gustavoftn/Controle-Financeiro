import { useOutletContext } from 'react-router-dom'
import Icon from './Icon'
import MonthPicker from './MonthPicker'
import ContaPicker from './ContaPicker'

export default function PageHeader({ titulo, subtitulo, comMes = true }) {
  const { abrirNovo, abrirVoz, vozSuportada } = useOutletContext()
  return (
    <header className="page-header">
      <div>
        <h1>{titulo}</h1>
        {subtitulo && <p className="sub">{subtitulo}</p>}
      </div>
      <div className="page-acoes">
        {comMes && <ContaPicker />}
        {comMes && <MonthPicker />}
        {vozSuportada && (
          <button className="btn btn-sec btn-voz" onClick={abrirVoz} title="Lançar falando">
            <Icon nome="microfone" /> Por voz
          </button>
        )}
        <button className="btn btn-pri" onClick={abrirNovo}><Icon nome="mais" /> Novo lançamento</button>
      </div>
    </header>
  )
}
