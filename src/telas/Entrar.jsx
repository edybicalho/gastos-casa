import { useState } from 'react'
import { Marca } from '../componentes'
import { dados, demonstracao } from '../dados'

const cores = ['#23634a', '#9f4978', '#315d9e', '#8f4d26']
const confirmarEmail = 'Peça para o Eduardo desligar a confirmação de e-mail no Supabase'

export function Entrar({ usuario, bloqueado, atualizarSessao, atualizarDados }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [perfilNegado, setPerfilNegado] = useState(false)
  const [nome, setNome] = useState('')
  const [cor, setCor] = useState(cores[0])
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')

  async function executar(acao, falhou) {
    setErro('')
    setOcupado(true)
    try {
      await acao()
    } catch (falha) {
      falhou(falha)
    } finally {
      setOcupado(false)
    }
  }

  function autenticar(evento) {
    evento.preventDefault()
    const criando = evento.nativeEvent.submitter?.value === 'criar'
    if (!demonstracao && senha.length < 6) {
      setErro('Senha muito curta. Use pelo menos 6 caracteres.')
      return
    }
    const endereco = email.trim().toLowerCase()
    return executar(async () => {
      if (criando) {
        const temSessao = await dados.criarSenha(endereco, senha)
        if (!temSessao) {
          setErro(confirmarEmail)
          return
        }
      } else {
        await dados.entrar(endereco, senha)
      }
      await atualizarSessao()
    }, (falha) => {
      if (falha.code === 'invalid_credentials') setErro('E-mail ou senha errados')
      else if (falha.code === 'email_not_confirmed') setErro(confirmarEmail)
      else if (falha.code === 'weak_password') setErro('A senha precisa ser mais forte. Tente outra.')
      else if (['email_exists', 'user_already_exists'].includes(falha.code)) setErro('Esse e-mail já tem uma conta. Toque em Entrar.')
      else setErro(criando ? 'Não deu para criar sua senha. Tente de novo.' : 'Não deu para entrar. Tente de novo.')
    })
  }

  function salvarPerfil() {
    return executar(async () => {
      await dados.salvarMembro({ user_id: usuario.id, nome: nome.trim(), cor })
      await atualizarDados()
    }, (falha) => {
      if (falha.code === '42501') setPerfilNegado(true)
      else setErro('Não deu para salvar seu nome. Tente de novo.')
    })
  }

  function sair() {
    return executar(async () => {
      await dados.sair()
      await atualizarSessao()
    }, () => setErro('Não deu para sair. Tente de novo.'))
  }

  const semAcesso = bloqueado || perfilNegado
  return (
    <main className="entrada">
      <Marca />
      {demonstracao && <p className="faixa-demo">Modo demonstração</p>}
      <section className="cartao-entrada">
        <span className="icone-entrada" aria-hidden="true">{usuario ? '👋' : '🔑'}</span>
        <h1>{semAcesso ? 'Acesso bloqueado' : usuario ? 'Como você se chama?' : 'Vamos entrar'}</h1>
        {erro && <p role="alert" className="erro-formulario">{erro}</p>}
        {semAcesso ? (
          <>
            <p role="alert" className="erro-formulario">Esse e-mail não está liberado.</p>
            <button className="primario" disabled={ocupado} onClick={sair}>Sair</button>
          </>
        ) : usuario ? (
          <form className="formulario" onSubmit={(evento) => { evento.preventDefault(); void salvarPerfil() }}>
            <label>Seu nome<input autoComplete="given-name" value={nome} onChange={(evento) => setNome(evento.target.value)} required maxLength={40} /></label>
            <fieldset>
              <legend>Sua cor</legend>
              <div className="cores">
                {cores.map((opcao, indice) => (
                  <button type="button" key={opcao} style={{ '--cor-perfil': opcao }} aria-pressed={cor === opcao}
                    aria-label={['Verde', 'Rosa', 'Azul', 'Laranja'][indice]} onClick={() => setCor(opcao)}>{cor === opcao && '✓'}</button>
                ))}
              </div>
            </fieldset>
            <button className="primario" disabled={ocupado || !nome.trim()}>Salvar meu nome</button>
            <button type="button" className="secundario" disabled={ocupado} onClick={sair}>Trocar e-mail</button>
          </form>
        ) : (
          <form className="formulario" onSubmit={autenticar}>
            <label>Seu e-mail
              <input type="email" autoComplete="username" value={email} required
                placeholder="voce@exemplo.com" onChange={(evento) => setEmail(evento.target.value)} />
            </label>
            <div className="campo-senha">
              <label htmlFor="senha">Senha</label>
              <div className="linha-senha">
                <input id="senha" type={mostrarSenha ? 'text' : 'password'} autoComplete="current-password"
                  value={senha} required aria-describedby="ajuda-senha" onChange={(evento) => setSenha(evento.target.value)} />
                <button type="button" className="secundario" aria-controls="senha" onClick={() => setMostrarSenha(!mostrarSenha)}>
                  <span aria-hidden="true">👁</span> {mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                </button>
              </div>
              <small id="ajuda-senha">{demonstracao ? 'Qualquer senha funciona na demonstração.' : 'Use pelo menos 6 caracteres.'}</small>
            </div>
            <button className="primario" type="submit" value="entrar" disabled={ocupado}>Entrar</button>
            <button className="secundario" type="submit" value="criar" disabled={ocupado}>Primeira vez? Criar minha senha</button>
          </form>
        )}
      </section>
    </main>
  )
}
