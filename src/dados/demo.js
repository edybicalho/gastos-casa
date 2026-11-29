import { criarExemplos, perfisDemo } from './exemplos'

const chave = 'gastos-da-casa/dados-v1'
const chaveUsuario = 'gastos-da-casa/usuario'
const ouvintes = new Set()

function ler() {
  const salvo = localStorage.getItem(chave)
  if (salvo) return JSON.parse(salvo)
  const exemplos = criarExemplos()
  localStorage.setItem(chave, JSON.stringify(exemplos))
  return exemplos
}

function alterar(mudar) {
  const gravar = () => {
    const banco = ler()
    mudar(banco)
    localStorage.setItem(chave, JSON.stringify(banco))
    ouvintes.forEach((ouvir) => ouvir())
  }
  return navigator.locks ? navigator.locks.request(chave, gravar) : Promise.resolve().then(gravar)
}

function usuarioAtual() {
  const id = localStorage.getItem(chaveUsuario) ?? 'eduardo'
  return perfisDemo.find((perfil) => perfil.user_id === id) ?? null
}

export const demo = {
  async listarGastos({ mes, limite } = {}) {
    const gastos = ler().gastos.filter((gasto) => !mes || gasto.data.startsWith(mes + '-'))
    gastos.sort((a, b) => b.data.localeCompare(a.data) || b.created_at.localeCompare(a.created_at) || b.id.localeCompare(a.id))
    return gastos.slice(0, limite)
  },
  adicionarGasto(gasto) {
    return alterar((banco) => {
      banco.gastos.push({
        ...gasto, id: crypto.randomUUID(), criado_por: usuarioAtual().user_id,
        created_at: new Date().toISOString(),
      })
    })
  },
  apagarGasto(id) {
    return alterar((banco) => {
      banco.gastos = banco.gastos.filter((gasto) => gasto.id !== id)
    })
  },
  async listarCategorias() {
    return ler().categorias
  },
  salvarLimite(id, limite) {
    return alterar((banco) => {
      banco.categorias.find((categoria) => categoria.id === id).limite_mensal_centavos = limite
    })
  },
  async listarContas(mes) {
    const { contas, pagamentos } = ler()
    return { contas, pagamentos: pagamentos.filter((pagamento) => pagamento.mes === mes) }
  },
  salvarConta(conta) {
    return alterar((banco) => {
      if (conta.id) {
        const anterior = banco.contas.find((item) => item.id === conta.id)
        Object.assign(anterior, conta)
      } else {
        banco.contas.push({ ...conta, id: crypto.randomUUID(), ativa: true })
      }
    })
  },
  marcarContaPaga(pagamento) {
    return alterar((banco) => {
      const existe = banco.pagamentos.some((item) => item.conta_id === pagamento.conta_id && item.mes === pagamento.mes)
      if (existe) throw new Error('Esta conta já foi paga neste mês.')
      banco.pagamentos.push({ ...pagamento, id: crypto.randomUUID(), pago_em: new Date().toISOString() })
    })
  },
  desmarcarContaPaga(id) {
    return alterar((banco) => {
      banco.pagamentos = banco.pagamentos.filter((pagamento) => pagamento.id !== id)
    })
  },
  async membros() {
    return perfisDemo
  },
  async salvarMembro() {
    // Os dois perfis de demonstração já estão cadastrados.
  },
  async sessao() {
    const perfil = usuarioAtual()
    return perfil && { id: perfil.user_id }
  },
  async entrar() {},
  async confirmarCodigo(email, codigo) {
    if (codigo !== '123456') throw new Error('Na demonstração, digite 123456.')
    localStorage.setItem(chaveUsuario, email.trim().toLowerCase().startsWith('esposa') ? 'esposa' : 'eduardo')
  },
  async sair() {
    localStorage.setItem(chaveUsuario, 'fora')
  },
  assinarSessao(ouvir) {
    function mudou(evento) {
      if ([chaveUsuario, null].includes(evento.key)) ouvir()
    }
    window.addEventListener('storage', mudou)
    return () => window.removeEventListener('storage', mudou)
  },
  assinarMudanças(ouvir) {
    ouvintes.add(ouvir)
    function mudou(evento) {
      if ([chave, null].includes(evento.key)) ouvir()
    }
    window.addEventListener('storage', mudou)
    return () => {
      ouvintes.delete(ouvir)
      window.removeEventListener('storage', mudou)
    }
  },
}
