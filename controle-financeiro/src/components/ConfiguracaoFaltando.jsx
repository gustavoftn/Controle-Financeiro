export default function ConfiguracaoFaltando() {
  return (
    <div className="tela-cheia">
      <div className="card" style={{ maxWidth: 560 }}>
        <h1 style={{ fontSize: '1.3rem', marginBottom: 12 }}>Falta configurar o Supabase</h1>
        <p>
          O arquivo <code>.env.local</code> não foi encontrado. Ele precisa ficar na pasta{' '}
          <code>controle-financeiro</code> (a mesma do <code>package.json</code>, não dentro de <code>src</code>).
        </p>
        <p>No terminal, dentro dessa pasta, rode:</p>
        <pre style={{ background: '#f1f3f7', padding: 12, borderRadius: 8 }}>Copy-Item .env.example .env.local</pre>
        <p>Depois pare o servidor (Ctrl+C) e rode <code>npm run dev</code> de novo.</p>
      </div>
    </div>
  )
}
