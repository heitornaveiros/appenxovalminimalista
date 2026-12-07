import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import {GUIA_PATH} from '@/config';


export const getAdminData=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {adminClient}=await import('./access.server');const db=adminClient(context.claims.email);
 // acesso_expira_em vem da migração do acesso anual; cliente sem tipos até os tipos serem regenerados.
 // eslint-disable-next-line @typescript-eslint/no-explicit-any
 const [c,a,k,g]=await Promise.all([(db as any).from('compradores').select('id,email,nome,status,produtos,criado_em,acesso_expira_em').order('criado_em',{ascending:false}).limit(1000),db.from('audios').select('id,titulo,ouvir_quando,duracao,audio_url,ordem').order('ordem').limit(50),db.from('complementos').select('id,codigo,titulo,descricao,pdf_path,link_compra,ordem').order('ordem').limit(50),db.storage.from('arquivos').list('guia')]);
 if(c.error||a.error||k.error)throw new Error('Não foi possível carregar a administração.');
 return {compradores:c.data as {id:string;email:string;nome:string;status:string;produtos:string[];criado_em:string;acesso_expira_em:string|null}[],audios:a.data,complementos:k.data,guia:!!g.data?.some(f=>GUIA_PATH.endsWith(f.name))};
});
const produtos=z.array(z.enum(['principal','mala','farmacinha'])).max(3);
export const saveComprador=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(i=>z.object({email:z.string().trim().toLowerCase().email().max(255),nome:z.string().trim().max(200),status:z.enum(['ativo','reembolsado','bloqueado']),produtos}).parse(i)).handler(async({data,context})=>{
 const {adminClient}=await import('./access.server');const db=adminClient(context.claims.email);const {error}=await db.from('compradores').upsert(data,{onConflict:'email'});if(error)throw new Error('Não foi possível salvar o comprador.');return {ok:true};
});
/** "Conceder acesso" manual: mesma regra de uma compra aprovada do principal (soma 365 dias se ativo). */
export const concederAcesso=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(i=>z.object({email:z.string().trim().toLowerCase().email().max(255)}).parse(i)).handler(async({data,context})=>{
 const {adminClient}=await import('./access.server');const {aplicarEvento}=await import('./webhook');
 // eslint-disable-next-line @typescript-eslint/no-explicit-any
 const db=adminClient(context.claims.email) as any;
 const {data:atual,error}=await db.from('compradores').select('status,produtos,nome,acesso_iniciado_em,acesso_expira_em').eq('email',data.email).maybeSingle();
 if(error)throw new Error('Não foi possível carregar o comprador.');
 const next=aplicarEvento(atual??null,{email:data.email,nome:atual?.nome??'',evento:'compra_aprovada',produtos:['principal'],transacao_id:`admin:${crypto.randomUUID()}`});
 const {error:e2}=await db.from('compradores').upsert({email:data.email,nome:atual?.nome??'',...next,status:'ativo'},{onConflict:'email'});
 if(e2)throw new Error('Não foi possível conceder o acesso.');return {ok:true,acesso_expira_em:next.acesso_expira_em};
});
export const saveAudio=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(i=>z.object({id:z.string().uuid().optional(),titulo:z.string().trim().min(1).max(200),ouvir_quando:z.string().trim().max(200),duracao:z.string().trim().max(10),audio_url:z.string().max(300).nullable(),ordem:z.number().int().min(0).max(1000)}).parse(i)).handler(async({data,context})=>{
 const {adminClient}=await import('./access.server');const db=adminClient(context.claims.email);const {id,...fields}=data;const {error}=id?await db.from('audios').update(fields).eq('id',id):await db.from('audios').insert(fields);if(error)throw new Error('Não foi possível salvar o áudio.');return {ok:true};
});
export const saveComplemento=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(i=>z.object({id:z.string().uuid().optional(),codigo:z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,40}$/),titulo:z.string().trim().min(1).max(200),descricao:z.string().trim().max(500),pdf_path:z.string().max(300).nullable(),link_compra:z.union([z.literal(''),z.string().url().max(500)]),ordem:z.number().int().min(0).max(1000)}).parse(i)).handler(async({data,context})=>{
 const {adminClient}=await import('./access.server');const db=adminClient(context.claims.email);const {id,...fields}=data;const {error}=id?await db.from('complementos').update(fields).eq('id',id):await db.from('complementos').insert(fields);if(error)throw new Error('Não foi possível salvar o complemento.');return {ok:true};
});
export const createUpload=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(i=>z.object({tipo:z.enum(['guia','audio','pdf'])}).parse(i)).handler(async({data,context})=>{
 const {adminClient}=await import('./access.server');const db=adminClient(context.claims.email);
 const path=data.tipo==='guia'?GUIA_PATH:data.tipo==='audio'?`audios/${crypto.randomUUID()}.mp3`:`complementos/${crypto.randomUUID()}.pdf`;
 const {data:u,error}=await db.storage.from('arquivos').createSignedUploadUrl(path,{upsert:true});if(error)throw new Error('Não foi possível preparar o envio.');return {path,token:u.token};
});
