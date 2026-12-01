import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import {GUIA_PATH} from '@/config';
import type {AntiEstado,Decisao} from './anti-enxoval';

export const getAnti=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {requireAcesso}=await import('./access.server');await requireAcesso(context.claims.email);
 const {data,error}=await context.supabase.from('anti_decisoes').select('item_key,decisao,preco').eq('user_id',context.userId).limit(15);if(error)throw new Error('Não foi possível carregar suas decisões.');
 const estado:AntiEstado={};for(const r of data)estado[r.item_key]={decisao:r.decisao as Decisao,preco:r.preco===null?null:Number(r.preco)};return estado;
});
export const saveAnti=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(i=>z.object({item:z.number().int().min(1).max(15),decisao:z.enum(['evitar','tenho','decidindo']),preco:z.number().min(0).max(1000000).nullable()}).parse(i)).handler(async({data,context})=>{
 const {requireAcesso}=await import('./access.server');await requireAcesso(context.claims.email);
 const {error}=await context.supabase.from('anti_decisoes').upsert({user_id:context.userId,item_key:data.item,decisao:data.decisao,preco:data.preco});if(error)throw new Error('Não foi possível salvar sua decisão.');return {ok:true};
});
export type AudioView={id:string;titulo:string;ouvir_quando:string;duracao:string;url:string|null;ouvido:boolean};
export const getAudios=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context}):Promise<AudioView[]>=>{
 const {requireAcesso,signed}=await import('./access.server');await requireAcesso(context.claims.email);
 const [a,o]=await Promise.all([context.supabase.from('audios').select('id,titulo,ouvir_quando,duracao,audio_url,ordem').order('ordem').limit(50),context.supabase.from('audio_ouvidos').select('audio_id').eq('user_id',context.userId).limit(50)]);
 if(a.error||o.error)throw new Error('Não foi possível carregar os áudios.');const ouvidos=new Set(o.data.map(r=>r.audio_id));
 return Promise.all(a.data.map(async r=>({id:r.id,titulo:r.titulo,ouvir_quando:r.ouvir_quando,duracao:r.duracao,url:await signed(r.audio_url),ouvido:ouvidos.has(r.id)})));
});
export const setOuvido=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(i=>z.object({id:z.string().uuid(),ouvido:z.boolean()}).parse(i)).handler(async({data,context})=>{
 const {requireAcesso}=await import('./access.server');await requireAcesso(context.claims.email);
 const q=data.ouvido?context.supabase.from('audio_ouvidos').upsert({user_id:context.userId,audio_id:data.id}):context.supabase.from('audio_ouvidos').delete().eq('user_id',context.userId).eq('audio_id',data.id);
 const {error}=await q;if(error)throw new Error('Não foi possível salvar.');return {ok:true};
});
export type ComplementoView={id:string;codigo:string;titulo:string;descricao:string;liberado:boolean;url:string|null;link_compra:string};
export const getBiblioteca=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context}):Promise<{guia:string|null;complementos:ComplementoView[]}>=>{
 const {requireAcesso,signed}=await import('./access.server');const acesso=await requireAcesso(context.claims.email);
 const {data,error}=await context.supabase.from('complementos').select('id,codigo,titulo,descricao,pdf_path,link_compra,ordem').order('ordem').limit(50);if(error)throw new Error('Não foi possível carregar a biblioteca.');
 const complementos=await Promise.all(data.map(async c=>{const liberado=acesso.isAdmin||acesso.produtos.includes(c.codigo);return {id:c.id,codigo:c.codigo,titulo:c.titulo,descricao:c.descricao,liberado,url:liberado?await signed(c.pdf_path,`${c.codigo}.pdf`):null,link_compra:c.link_compra};}));
 return {guia:await signed(GUIA_PATH,'guia-enxoval-minimalista.pdf'),complementos};
});
