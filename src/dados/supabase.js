import { createClient } from '@supabase/supabase-js'
import { deslocarMes } from '../logica/datas'

async function resultado(operacao) {
  const { data, error } = await operacao
  if (error) throw error
  return data
}

async function todas(asPaginas) {
  const tamanho = 500
  const linhas = []
  for (let inicio = 0; ; inicio += tamanho) {
    const pagina = await resultado(asPaginas().range(inicio, inicio + tamanho - 1))
    linhas.push(...pagina)
    if (pagina.length < tamanho) return linhas
  }
}

export function criarDadosSupabase(url, chave) {
  const supabase = createClient(url, chave)
  const tabela = (nome) => supabase.from(nome)

  return {
    listarGastos({ mes, limite } = {}) {
      const consulta = () => {
        const gastos = tabela('gastos').select()
          .order('data', { ascending: false })
          .order('created_at', { ascending: false })
          .order('id', { ascending: false })
        return mes ? gastos.gte('data', mes + '-01').lt('data', deslocarMes(mes, 1) + '-01') : gastos
      }
      return limite ? resultado(consulta().limit(limite)) : todas(consulta)
    },
    adicionarGasto(gasto) {
      return resultado(tabela('gastos').insert(gasto))
    },
    apagarGasto(id) {
      return resultado(tabela('gastos').delete().eq('id', id))
    },
    listarCategorias() {
      return resultado(tabela('categorias').select().order('ordem'))
    },
    salvarLimite(id, limite) {
      return resultado(tabela('categorias').update({ limite_mensal_centavos: limite }).eq('id', id))
    },
    async listarContas(mes) {
      const [contas, pagamentos] = await Promise.all([
        todas(() => tabela('contas_fixas').select().order('dia_vencimento').order('id')),
        todas(() => tabela('pagamentos_contas').select().eq('mes', mes).order('id')),
      ])
      return { contas, pagamentos }
    },
    salvarConta({ id, ...conta }) {
      return resultado(id ? tabela('contas_fixas').update(conta).eq('id', id) : tabela('contas_fixas').insert(conta))
    },
    async marcarContaPaga(pagamento) {
      try {
        await resultado(tabela('pagamentos_contas').insert(pagamento))
      } catch (erro) {
        if (erro.code === '23505') throw new Error('Esta conta já foi paga neste mês.')
        throw erro
      }
    },
    desmarcarContaPaga(id) {
      return resultado(tabela('pagamentos_contas').delete().eq('id', id))
    },
    membros() {
      return resultado(tabela('membros').select().order('created_at'))
    },
    emailPermitido() {
      return resultado(supabase.rpc('email_permitido'))
    },
    async salvarMembro(perfil) {
      try {
        await resultado(tabela('membros').insert(perfil))
      } catch (erro) {
        if (erro.code === '23505') return
        throw erro
      }
    },
    async sessao() {
      const { session } = await resultado(supabase.auth.getSession())
      return session?.user ?? null
    },
    entrar(email, password) {
      return resultado(supabase.auth.signInWithPassword({ email, password }))
    },
    async criarSenha(email, password) {
      const { session } = await resultado(supabase.auth.signUp({ email, password }))
      return Boolean(session)
    },
    sair() {
      return resultado(supabase.auth.signOut({ scope: 'local' }))
    },
    assinarSessao(ouvir) {
      const { data } = supabase.auth.onAuthStateChange((evento) => {
        if (evento === 'SIGNED_OUT' || evento === 'SIGNED_IN' || evento === 'USER_UPDATED') {
          setTimeout(ouvir, 0)
        }
      })
      return () => data.subscription.unsubscribe()
    },
    assinarMudanças(ouvir) {
      const canal = supabase.channel('gastos-da-casa')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'gastos' }, ouvir)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'pagamentos_contas' }, ouvir)
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') ouvir()
        })
      return () => { void supabase.removeChannel(canal) }
    },
  }
}
