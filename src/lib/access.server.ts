import {supabaseAdmin} from '@/integrations/supabase/client.server';
import {ACESSO_LIVRE,ADMIN_EMAILS} from '@/config';
import {hasPrincipal,motivoBloqueio,type CompradorAcesso,type MotivoBloqueio} from './access-rules';
export type Acesso={principal:boolean;produtos:string[];isAdmin:boolean;expiraEm:string|null;motivo:MotivoBloqueio|null};
export function isAdminEmail(email:unknown){return typeof email==='string'&&ADMIN_EMAILS.map(e=>e.toLowerCase()).includes(email.toLowerCase());}
export async function getAcesso(email:unknown):Promise<Acesso>{
 const isAdmin=isAdminEmail(email);let buyer:CompradorAcesso|null=null;
 if(typeof email==='string'&&email){
  // acesso_expira_em vem da migração do acesso anual; cliente sem tipos até os tipos serem regenerados.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const {data,error}=await (supabaseAdmin as any).from('compradores').select('status,produtos,acesso_expira_em').eq('email',email.toLowerCase()).maybeSingle();
  if(error)throw new Error('Não foi possível conferir seu acesso.');
  buyer=data??null;
 }
 const agora=new Date();const principal=hasPrincipal(ACESSO_LIVRE,buyer,agora);
 return {principal,produtos:principal&&buyer?.status==='ativo'?buyer.produtos:[],isAdmin,expiraEm:buyer?.acesso_expira_em??null,motivo:motivoBloqueio(ACESSO_LIVRE,buyer,agora)};
}
export async function requireAcesso(email:unknown){const a=await getAcesso(email);if(!a.principal)throw new Error('Acesso não liberado.');return a;}
export function requireAdmin(email:unknown){if(!isAdminEmail(email))throw new Error('Acesso restrito à administração.');}
export function adminClient(email:unknown){requireAdmin(email);return supabaseAdmin;}
export async function signed(path:string|null|undefined,download?:string){if(!path)return null;const {data,error}=await supabaseAdmin.storage.from('arquivos').createSignedUrl(path,3600,download?{download}:undefined);if(error)return null;const url=new URL(data.signedUrl);const publicBase=import.meta.env['VITE_SUPABASE_URL'];return publicBase?`${publicBase}${url.pathname}${url.search}`:null;}
