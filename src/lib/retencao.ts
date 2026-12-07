import {corteRetencao,deveApagarDados} from './access-rules';

/**
 * Job de retenção (docs/app-spec.md): apaga os dados pessoais de contas expiradas há mais de 90 dias.
 * Apagar o usuário do Auth remove em cascata perfil, roupas, compras, decisões do Anti-Enxoval e áudios ouvidos.
 * O registro em `compradores` (e-mail, produtos, datas) fica, porque é o registro da compra e permite renovar
 * com o mesmo e-mail. Esta lógica não conhece o Supabase: recebe as operações por parâmetro, para ser testada.
 */
export type DepsRetencao={
 /** E-mails (minúsculos) de compradores com acesso_expira_em anterior ao corte. */
 listarExpirados:(corte:Date)=>Promise<{email:string;acesso_expira_em:string|null}[]>;
 /** Usuários do Auth, página a página (página começa em 1). Lista vazia = fim. */
 listarUsuarios:(pagina:number)=>Promise<{id:string;email:string|null|undefined}[]>;
 apagarUsuario:(id:string)=>Promise<void>;
 isAdmin:(email:string)=>boolean;
};
export type ResultadoRetencao={expirados:number;apagados:number;semConta:number;erros:number};

const MAX_PAGINAS=100;

export async function executarRetencao(deps:DepsRetencao,agora:Date=new Date()):Promise<ResultadoRetencao>{
 const candidatos=(await deps.listarExpirados(corteRetencao(agora)))
  .filter(c=>deveApagarDados(c.acesso_expira_em,agora))
  .map(c=>c.email.toLowerCase())
  .filter(email=>!deps.isAdmin(email));
 const alvo=new Set(candidatos);
 const resultado:ResultadoRetencao={expirados:alvo.size,apagados:0,semConta:0,erros:0};
 if(alvo.size===0)return resultado;
 const encontrados=new Map<string,string>();
 for(let pagina=1;pagina<=MAX_PAGINAS&&encontrados.size<alvo.size;pagina++){
  const usuarios=await deps.listarUsuarios(pagina);
  if(usuarios.length===0)break;
  for(const u of usuarios){const email=u.email?.toLowerCase();if(email&&alvo.has(email))encontrados.set(email,u.id);}
 }
 resultado.semConta=alvo.size-encontrados.size;
 for(const id of encontrados.values()){
  try{await deps.apagarUsuario(id);resultado.apagados++;}catch{resultado.erros++;}
 }
 return resultado;
}
