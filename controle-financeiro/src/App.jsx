import { useState } from 'react'
import './App.css'

function App() {
  const [transacoes, setTransacoes] = useState([
    { id: 1, descricao: 'Salário', valor: 3000, tipo: 'receita' },
    { id: 2, descricao: 'Aluguel', valor: 1200, tipo: 'despesa' },
  ])

  // NOVO: um estado para cada campo do formulário
  const [descricao, setDescricao] = useState('')
  const [valor, setValor] = useState('')
  const [tipo, setTipo] = useState('despesa')

  // NOVO: função chamada quando o formulário é enviado
  function adicionarTransacao(evento) {
    evento.preventDefault() // impede o navegador de recarregar a página

    if (!descricao.trim() || Number(valor) <= 0) {
      alert('Preencha a descrição e um valor maior que zero.')
      return
    }

    const nova = {
      id: Date.now(),
      descricao: descricao.trim(),
      valor: Number(valor),
      tipo,
    }

    setTransacoes([...transacoes, nova])

    // limpa os campos
    setDescricao('')
    setValor('')
  }

  const entradas = transacoes
    .filter((t) => t.tipo === 'receita')
    .reduce((soma, t) => soma + t.valor, 0)

  const saidas = transacoes
    .filter((t) => t.tipo === 'despesa')
    .reduce((soma, t) => soma + t.valor, 0)

  const saldo = entradas - saidas

  return (
    <main>
      <h1>Controle Financeiro</h1>

      <section>
        <p>Entradas: R$ {entradas.toFixed(2)}</p>
        <p>Saídas: R$ {saidas.toFixed(2)}</p>
        <p><strong>Saldo: R$ {saldo.toFixed(2)}</strong></p>
      </section>

      {/* NOVO: formulário */}
      <form onSubmit={adicionarTransacao}>
        <input
          type="text"
          placeholder="Descrição"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />

        <input
          type="number"
          placeholder="Valor"
          step="0.01"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
        />

        <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="receita">Receita</option>
          <option value="despesa">Despesa</option>
        </select>

        <button type="submit">Adicionar</button>
      </form>

      <ul>
        {transacoes.map((t) => (
          <li key={t.id}>
            {t.descricao}: {t.tipo === 'despesa' ? '-' : '+'} R$ {t.valor.toFixed(2)}
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App