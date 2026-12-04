import { useOutletContext } from 'react-router-dom'
import Icon from './Icon'
import MonthPicker from './MonthPicker'

export default function PageHeader({ titulo, subtitulo, comMes = true }) {
  const { abrirNovo } = useOutletContext()
  return (
    <header className="page-header">
      <div>
        <h1>{titulo}</h1>
        {subtitulo && <p className="sub">{subtitulo}</p>}
      </div>
      <div className="page-acoes">
        {comMes && <MonthPicker />}
        <button className="btn btn-pri" onClick={abrirNovo}><Icon nome="mais" /> Novo lançamento</button>
      </div>
    </header>
  )
}
