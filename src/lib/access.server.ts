import {supabaseAdmin} from '@/integrations/supabase/client.server';
import {ACESSO_LIVRE,ADMIN_EMAILS} from '@/config';
import {hasPrincipal} from './access-rules';
export type Acesso={principal:boolean;produtos:string[];isAdmin:boolean};
export function isAdminEmail(email:unknown){return typeof email==='string'&&ADMIN_EMAILS.map(e=>e.toLowerCase()).includes(email.toLowerCase());}
export async function getAcesso(email:unknown):Promise<Acesso>{
 const isAdmin=isAdminEmail(email);let produtos:string[]=[];let ativo=false;
 if(typeof email==='string'&&email){const {data,error}=await supabaseAdmin.from('compradores').select('status,produtos').eq('email',email.toLowerCase()).maybeSingle();if(error)throw new Error('Não foi possível conferir seu acesso.');if(data?.status==='ativo'){ativo=true;produtos=data.produtos;}}
 return {principal:hasPrincipal(ACESSO_LIVRE,{status:ativo?'ativo':'bloqueado',produtos}),produtos,isAdmin};
}
export async function requireAcesso(email:unknown){const a=await getAcesso(email);if(!a.principal)throw new Error('Acesso não liberado.');return a;}
export function requireAdmin(email:unknown){if(!isAdminEmail(email))throw new Error('Acesso restrito à administração.');}
export function adminClient(email:unknown){requireAdmin(email);return supabaseAdmin;}
export async function signed(path:string|null|undefined,download?:string){if(!path)return null;const {data,error}=await supabaseAdmin.storage.from('arquivos').createSignedUrl(path,3600,download?{download}:undefined);if(error)return null;const url=new URL(data.signedUrl);const publicBase=import.meta.env['VITE_SUPABASE_URL'];return publicBase?`${publicBase}${url.pathname}${url.search}`:null;}
