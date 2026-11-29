import { demo } from './demo'
import { criarDadosSupabase } from './supabase'

const { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: chave } = import.meta.env
export const demonstracao = !url || !chave
export const dados = demonstracao ? demo : criarDadosSupabase(url, chave)
