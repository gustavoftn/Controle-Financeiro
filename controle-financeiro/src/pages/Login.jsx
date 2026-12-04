import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

const traduzirErro = (msg) =>
  ({
    'Invalid login credentials': 'E-mail ou senha inválidos.',
    'Email not confirmed': 'Confirme seu e-mail antes de entrar (verifique sua caixa de entrada).',
    'User already registered': 'Este e-mail já está cadastrado.',
  })[msg] ?? msg

export default function Login() {
  const { entrar, cadastrar } = useAuth()
  const [modo, setModo] = useState('entrar')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    setErro('')
    setAviso('')
    if (modo === 'cadastrar' && senha.length < 6) return setErro('A senha deve ter pelo menos 6 caracteres.')
    setEnviando(true)
    const { data, error } = modo === 'entrar'
      ? await entrar(email.trim(), senha)
      : await cadastrar(nome.trim(), email.trim(), senha)
    setEnviando(false)
    if (error) return setErro(traduzirErro(error.message))
    if (modo === 'cadastrar' && !data.session) {
      setAviso('Conta criada! Enviamos um link de confirmação para o seu e-mail.')
      setModo('entrar')
    }
  }

  return (
    <div className="login">
      <div className="login-lado">
        <div className="marca grande"><span className="marca-logo">R$</span> Controladoria</div>
        <h1>Suas finanças, organizadas.</h1>
        <p>Registre entradas e saídas, acompanhe o saldo mês a mês e veja para onde vai o seu dinheiro.</p>
        <ul>
          <li>Lançamentos com categorias personalizadas</li>
          <li>Resumo mensal e evolução de 6 meses</li>
          <li>Dados privados: cada usuário vê apenas os seus</li>
        </ul>
      </div>

      <div className="login-form-wrap">
        <form className="card form login-form" onSubmit={enviar}>
          <h2>{modo === 'entrar' ? 'Entrar' : 'Criar conta'}</h2>

          {modo === 'cadastrar' && (
            <label>Nome<input value={nome} onChange={(e) => setNome(e.target.value)} required autoComplete="name" /></label>
          )}
          <label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></label>
          <label>
            Senha
            <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required
              autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'} />
          </label>

          {erro && <p className="alerta erro">{erro}</p>}
          {aviso && <p className="alerta ok">{aviso}</p>}

          <button className="btn btn-pri bloco" disabled={enviando}>
            {enviando ? 'Aguarde…' : modo === 'entrar' ? 'Entrar' : 'Criar conta'}
          </button>

          <p className="troca">
            {modo === 'entrar' ? 'Ainda não tem conta?' : 'Já tem conta?'}{' '}
            <button type="button" className="link" onClick={() => { setModo(modo === 'entrar' ? 'cadastrar' : 'entrar'); setErro('') }}>
              {modo === 'entrar' ? 'Cadastre-se' : 'Entrar'}
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}
