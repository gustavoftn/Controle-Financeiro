/**
 * Interpreta uma frase falada ("gastei 50 reais no mercado ontem no nubank")
 * e devolve os campos de um lançamento. Tudo roda no navegador, sem serviço externo.
 */

const NUMEROS = {
  zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9,
  dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17,
  dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70,
  oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, duzentas: 200, trezentos: 300, trezentas: 300,
  quatrocentos: 400, quatrocentas: 400, quinhentos: 500, quinhentas: 500, seiscentos: 600, seiscentas: 600,
  setecentos: 700, setecentas: 700, oitocentos: 800, oitocentas: 800, novecentos: 900, novecentas: 900,
}

const MOEDA = new Set(['reais', 'real', 'conto', 'contos', 'pila', 'pilas'])

const PALAVRAS_ENTRADA = [
  'recebi', 'receber', 'recebido', 'recebimento', 'ganhei', 'ganho', 'entrou', 'entrada', 'receita', 'salario',
  'deposito', 'depositaram', 'depositou', 'vendi', 'venda', 'rendimento', 'rendeu', 'reembolso', 'caiu',
  'me pagou', 'me pagaram', 'freela', 'freelance', 'dividendos',
]

const VERBOS_DESCARTAR = new Set([
  'gastei', 'gasto', 'gastou', 'paguei', 'pagar', 'pago', 'comprei', 'compra', 'recebi', 'ganhei', 'entrou',
  'caiu', 'lancar', 'lanca', 'lance', 'lancamento', 'adicionar', 'adiciona', 'registrar', 'registra', 'anota',
  'anotar', 'coloca', 'colocar', 'despesa', 'saida', 'entrada', 'receita', 'tive', 'teve', 'fiz', 'foi', 'foram',
  'hoje', 'ontem', 'anteontem', 'r$', 'reais', 'real', 'centavos', 'centavo', 'conto', 'contos', 'pila', 'pilas',
])

const PALAVRAS_BORDA = new Set([
  'de', 'do', 'da', 'dos', 'das', 'no', 'na', 'nos', 'nas', 'em', 'com', 'pro', 'pra', 'para', 'pelo', 'pela',
  'o', 'a', 'os', 'as', 'um', 'uma', 'e', 'que', 'eu', 'me', 'meu', 'minha', 'mais', 'ai', 'por',
])

/** palavra-chave -> nomes de categoria que ela sugere (na ordem de preferência) */
const SINONIMOS = [
  [['mercado', 'supermercado', 'padaria', 'restaurante', 'lanche', 'lanchonete', 'ifood', 'almoco', 'jantar',
    'cafe', 'comida', 'pizza', 'hamburguer', 'acougue', 'feira', 'hortifruti', 'delivery'], ['alimentacao', 'mercado', 'comida']],
  [['uber', '99', 'taxi', 'gasolina', 'combustivel', 'etanol', 'alcool', 'onibus', 'metro', 'estacionamento',
    'pedagio', 'passagem', 'oficina', 'mecanico', 'ipva'], ['transporte', 'carro']],
  [['aluguel', 'condominio', 'luz', 'energia', 'agua', 'internet', 'gas', 'iptu', 'conta de luz', 'conta de agua'], ['moradia', 'casa', 'contas']],
  [['farmacia', 'remedio', 'medico', 'consulta', 'dentista', 'exame', 'plano de saude', 'hospital', 'academia'], ['saude']],
  [['cinema', 'show', 'bar', 'balada', 'viagem', 'netflix', 'spotify', 'jogo', 'passeio', 'festa', 'cerveja'], ['lazer', 'diversao']],
  [['escola', 'curso', 'faculdade', 'livro', 'mensalidade', 'material escolar', 'aula'], ['educacao']],
  [['salario', 'pagamento do trabalho', 'holerite'], ['salario']],
  [['freela', 'freelance', 'projeto', 'bico', 'servico'], ['freelance', 'servicos']],
  [['dividendos', 'rendimento', 'rendeu', 'juros', 'investimento', 'cdb', 'tesouro'], ['investimentos', 'investimento']],
]

/** sem acento, minúsculo */
export const normalizar = (texto) =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

const contemExpressao = (textoNorm, expr) => ` ${textoNorm} `.includes(` ${expr} `)

/** "3.000" -> 3000, "1.250,90" -> 1250.9, "120,50" -> 120.5, "12.50" -> 12.5 */
function numeroDeDigitos(token) {
  const t = token.replace(/^r\$/, '')
  if (!/^\d[\d.,]*$/.test(t)) return null
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) return Number(t.replace(/\./g, '').replace(',', '.'))
  if (/^\d+,\d{1,2}$/.test(t)) return Number(t.replace(',', '.'))
  if (/^\d+\.\d{1,2}$/.test(t)) return Number(t)
  if (/^\d+$/.test(t)) return Number(t)
  return null
}

/** Lê um número a partir de tokens[i]; devolve { valor, fim } (fim exclusivo) ou null. */
function lerNumero(tokens, i) {
  let fim
  let valor
  const digitos = numeroDeDigitos(tokens[i])
  if (digitos !== null) {
    valor = digitos
    fim = i + 1
    if (tokens[fim] === 'mil') { valor *= 1000; fim++ }
  } else if (tokens[i] in NUMEROS || tokens[i] === 'mil') {
    let total = 0
    let atual = 0
    let j = i
    while (j < tokens.length) {
      const t = tokens[j]
      if (t in NUMEROS) atual += NUMEROS[t]
      else if (t === 'mil') { total += (atual || 1) * 1000; atual = 0 }
      else if (t === 'e' && j > i && (tokens[j + 1] in NUMEROS || tokens[j + 1] === 'mil')) { j++; continue }
      else break
      j++
    }
    valor = total + atual
    fim = j
  } else {
    return null
  }
  return { valor, fim }
}

/** Encontra todos os valores possíveis na frase. */
function encontrarValores(tokens) {
  const achados = []
  for (let i = 0; i < tokens.length; i++) {
    const n = lerNumero(tokens, i)
    if (!n) continue
    let { valor, fim } = n
    const inicio = i > 0 && tokens[i - 1] === 'r$' ? i - 1 : i
    let moeda = inicio < i || tokens[i].startsWith('r$')
    if (MOEDA.has(tokens[fim])) { moeda = true; fim++ }
    // centavos: "45 reais e 90 (centavos)", "120 e 50"
    if (tokens[fim] === 'e' && Number.isInteger(valor)) {
      const c = lerNumero(tokens, fim + 1)
      const temCentavos = c && /^centavos?$/.test(tokens[c.fim] ?? '')
      const aposMoeda = MOEDA.has(tokens[fim - 1])
      const digitos = numeroDeDigitos(tokens[i]) !== null && c && /^\d{2}$/.test(tokens[fim + 1])
      if (c && c.valor < 100 && (temCentavos || aposMoeda || digitos)) {
        valor += c.valor / 100
        fim = c.fim + (temCentavos ? 1 : 0)
        if (MOEDA.has(tokens[fim])) fim++
        moeda = moeda || temCentavos
      }
    }
    const ehDia = i > 0 && tokens[i - 1] === 'dia'
    achados.push({ inicio, fim, valor: Math.round(valor * 100) / 100, moeda, ehDia })
    i = fim - 1
  }
  return achados
}

function isoLocal(d) {
  const c = new Date(d)
  c.setMinutes(c.getMinutes() - c.getTimezoneOffset())
  return c.toISOString().slice(0, 10)
}

function interpretarData(tokens, valores, hoje) {
  const base = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
  if (tokens.includes('anteontem')) { base.setDate(base.getDate() - 2); return isoLocal(base) }
  if (tokens.includes('ontem')) { base.setDate(base.getDate() - 1); return isoLocal(base) }
  const dia = valores.find((v) => v.ehDia)
  if (dia && dia.valor >= 1 && dia.valor <= 31) {
    const d = new Date(base.getFullYear(), base.getMonth(), dia.valor)
    if (d > base) d.setMonth(d.getMonth() - 1) // "dia 28" falado no dia 3 = mês passado
    return isoLocal(d)
  }
  return isoLocal(base)
}

function encontrarConta(tokens, textoNorm, contas) {
  const ativas = contas.filter((c) => !c.arquivada)
  // 1) pelo nome ("nubank", "itau", "conta principal")
  const porNome = [...ativas]
    .sort((a, b) => b.nome.length - a.nome.length)
    .find((c) => contemExpressao(textoNorm, normalizar(c.nome)))
  if (porNome) return { conta: porNome, termos: normalizar(porNome.nome).split(/\s+/) }
  // 2) pelo tipo ("no cartão", "em dinheiro")
  const porTipo = [
    [['cartao', 'credito'], 'cartao'],
    [['dinheiro', 'carteira', 'especie'], 'carteira'],
    [['poupanca'], 'poupanca'],
  ]
  for (const [palavras, tipo] of porTipo) {
    const palavra = palavras.find((p) => tokens.includes(p))
    const conta = palavra && ativas.find((c) => c.tipo === tipo)
    if (conta) return { conta, termos: palavras }
  }
  return { conta: null, termos: [] }
}

function encontrarCategoria(textoNorm, tipo, categorias) {
  const doTipo = categorias.filter((c) => c.tipo === tipo)
  const direta = [...doTipo]
    .sort((a, b) => b.nome.length - a.nome.length)
    .find((c) => contemExpressao(textoNorm, normalizar(c.nome)))
  if (direta) return direta
  for (const [palavras, nomes] of SINONIMOS) {
    if (!palavras.some((p) => contemExpressao(textoNorm, p))) continue
    for (const nome of nomes) {
      const cat = doTipo.find((c) => normalizar(c.nome) === nome)
      if (cat) return cat
    }
  }
  return null
}

/**
 * @param {string} frase transcrição
 * @param {{categorias?: object[], contas?: object[], hoje?: Date}} ctx
 */
export function interpretarFrase(frase, { categorias = [], contas = [], hoje = new Date() } = {}) {
  const original = frase.trim().replace(/\s+/g, ' ').replace(/r\$\s*/gi, 'R$ ').split(' ').filter(Boolean)
  // pontuação final ("mercado.", "nubank,") atrapalha o casamento
  const tokens = original.map((t) => normalizar(t).replace(/[.,!?;:]+$/, ''))
  const textoNorm = tokens.join(' ')

  const valores = encontrarValores(tokens)
  const candidatos = valores.filter((v) => !v.ehDia && v.valor > 0)
  const escolhido =
    candidatos.find((v) => v.moeda) ?? [...candidatos].sort((a, b) => b.valor - a.valor)[0] ?? null

  const tipo = PALAVRAS_ENTRADA.some((p) => contemExpressao(textoNorm, p)) ? 'entrada' : 'saida'
  const data = interpretarData(tokens, valores, hoje)
  const { conta, termos: termosConta } = encontrarConta(tokens, textoNorm, contas)
  const categoria = encontrarCategoria(textoNorm, tipo, categorias)

  // Descrição: o que sobra tirando valor, data, conta e verbos
  const remover = new Set()
  if (escolhido) for (let i = escolhido.inicio; i < escolhido.fim; i++) remover.add(i)
  for (const v of valores) if (v.ehDia) for (let i = v.inicio - 1; i < v.fim; i++) remover.add(i)
  tokens.forEach((t, i) => {
    if (VERBOS_DESCARTAR.has(t) || termosConta.includes(t)) remover.add(i)
  })
  let resto = original.filter((_, i) => !remover.has(i)).map((t) => t.replace(/[.,!?;:]+$/, ''))
  const borda = (t) => PALAVRAS_BORDA.has(normalizar(t))
  while (resto.length && borda(resto[0])) resto.shift()
  while (resto.length && borda(resto[resto.length - 1])) resto.pop()
  // conectivos repetidos no meio ("mercado no no") viram um só
  resto = resto.filter((t, i) => !(borda(t) && i > 0 && borda(resto[i - 1])))
  let descricao = resto.join(' ').trim()
  if (!descricao) descricao = categoria?.nome ?? 'Lançamento por voz'
  descricao = descricao.charAt(0).toUpperCase() + descricao.slice(1)

  return {
    tipo,
    valor: escolhido?.valor ?? null,
    data,
    descricao: descricao.slice(0, 120),
    categoria_id: categoria?.id ?? null,
    conta_id: conta?.id ?? null,
  }
}
