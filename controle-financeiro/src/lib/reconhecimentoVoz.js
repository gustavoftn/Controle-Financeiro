const Reconhecimento = typeof window !== 'undefined'
  ? window.SpeechRecognition || window.webkitSpeechRecognition
  : undefined

/** Chrome, Edge e Safari têm reconhecimento de fala; o Firefox não. */
export const vozSuportada = Boolean(Reconhecimento)

const MENSAGENS_ERRO = {
  'not-allowed': 'Permita o uso do microfone no navegador para lançar por voz.',
  'service-not-allowed': 'Permita o uso do microfone no navegador para lançar por voz.',
  'no-speech': 'Não ouvi nada. Tente de novo, falando perto do microfone.',
  'audio-capture': 'Nenhum microfone encontrado.',
  network: 'O reconhecimento de voz precisa de internet.',
}

/**
 * Começa a ouvir em português.
 * Retorna { parar } (encerra e entrega o que ouviu) e { cancelar } (descarta, sem callbacks).
 * onParcial(texto) durante a fala; onFinal(texto) ao terminar; onErro(mensagem).
 */
export function ouvir({ onParcial, onFinal, onErro }) {
  const rec = new Reconhecimento()
  rec.lang = 'pt-BR'
  rec.interimResults = true
  rec.continuous = false
  rec.maxAlternatives = 1

  let texto = ''
  let falhou = false
  let cancelado = false
  rec.onresult = (e) => {
    if (cancelado) return
    texto = Array.from(e.results).map((r) => r[0].transcript).join(' ').trim()
    onParcial?.(texto)
  }
  rec.onerror = (e) => {
    if (cancelado || e.error === 'aborted') return
    falhou = true
    onErro?.(MENSAGENS_ERRO[e.error] ?? `Erro no reconhecimento de voz (${e.error}).`)
  }
  rec.onend = () => {
    if (cancelado || falhou) return
    if (texto) onFinal?.(texto)
    else onErro?.(MENSAGENS_ERRO['no-speech'])
  }
  try {
    rec.start()
  } catch {
    falhou = true
    setTimeout(() => !cancelado && onErro?.('Não foi possível iniciar o microfone.'))
  }
  return {
    parar: () => rec.stop(),
    cancelar: () => { cancelado = true; rec.abort() },
  }
}
