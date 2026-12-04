import { test } from 'node:test'
import assert from 'node:assert/strict'
import { interpretarFrase } from '../src/lib/voz.js'

const categorias = ['Salário:entrada','Freelance:entrada','Investimentos:entrada','Outras receitas:entrada','Moradia:saida','Alimentação:saida','Transporte:saida','Saúde:saida','Lazer:saida','Educação:saida','Outras despesas:saida']
  .map((s)=>{const [nome,tipo]=s.split(':');return {id:'cat:'+nome,nome,tipo}})
const contas = [{id:'c:principal',nome:'Conta principal',tipo:'corrente'},{id:'c:nubank',nome:'Nubank',tipo:'cartao'},{id:'c:carteira',nome:'Carteira',tipo:'carteira'},{id:'c:itau',nome:'Itaú',tipo:'corrente'}]
const hoje = new Date(2026, 11, 4)
const casos = [
  ['gastei 50 reais no mercado ontem no nubank', {tipo:'saida',valor:50,descricao:'Mercado',data:'2026-12-03',categoria_id:'cat:Alimentação',conta_id:'c:nubank'}],
  ['recebi R$ 3.000 de salário', {tipo:'entrada',valor:3000,descricao:'Salário',categoria_id:'cat:Salário'}],
  ['paguei 120,50 de conta de luz no itaú', {valor:120.5,descricao:'Conta de luz',categoria_id:'cat:Moradia',conta_id:'c:itau'}],
  ['comprei um tênis de 300 reais no cartão', {valor:300,descricao:'Tênis',conta_id:'c:nubank',categoria_id:null}],
  ['uber 23,90', {valor:23.9,descricao:'Uber',categoria_id:'cat:Transporte'}],
  ['recebi 2 mil do freela', {tipo:'entrada',valor:2000,categoria_id:'cat:Freelance'}],
  ['gastei cinquenta e dois reais na farmácia em dinheiro', {valor:52,descricao:'Farmácia',categoria_id:'cat:Saúde',conta_id:'c:carteira'}],
  ['dois mil e quinhentos de aluguel dia 5', {valor:2500,descricao:'Aluguel',data:'2026-11-05',categoria_id:'cat:Moradia'}],
  ['paguei 45 reais e 90 centavos de pizza anteontem', {valor:45.9,descricao:'Pizza',data:'2026-12-02',categoria_id:'cat:Alimentação'}],
  ['R$1.250,90 de mensalidade da faculdade', {valor:1250.9,descricao:'Mensalidade da faculdade',categoria_id:'cat:Educação'}],
  ['Gastei R$ 80 no cinema.', {valor:80,descricao:'Cinema',categoria_id:'cat:Lazer'}],
  ['almoço 32', {valor:32,descricao:'Almoço',categoria_id:'cat:Alimentação'}],
  ['dia 2 paguei 15 de estacionamento', {valor:15,data:'2026-12-02',descricao:'Estacionamento'}],
  ['paguei 120 e 50 de luz no nubank', {valor:120.5,descricao:'Luz',categoria_id:'cat:Moradia',conta_id:'c:nubank'}],
  ['gastei 45 reais e 90 no posto', {valor:45.9,descricao:'Posto'}],
  ['comprei 2 pizzas por 80 reais', {valor:80,descricao:'2 pizzas'}],
  ['recebi 1.500 de dividendos', {tipo:'entrada',valor:1500,categoria_id:'cat:Investimentos'}],
]
for (const [frase, esperado] of casos) {
  test(frase, () => {
    const r = interpretarFrase(frase, { categorias, contas, hoje })
    for (const [campo, valor] of Object.entries(esperado)) assert.equal(r[campo], valor, campo)
  })
}
