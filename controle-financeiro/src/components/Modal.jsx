import { useEffect } from 'react'
import Icon from './Icon'

export default function Modal({ titulo, onFechar, children }) {
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onFechar])

  return (
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
        <div className="modal-topo">
          <h2 id="modal-titulo">{titulo}</h2>
          <button className="btn-icone" onClick={onFechar} aria-label="Fechar"><Icon nome="fechar" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}
