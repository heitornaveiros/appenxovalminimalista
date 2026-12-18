// Conteúdos pagos (Anti-Enxoval, áudios, biblioteca), usados pelo app web e pelo app de celular. Toda leitura confere o acesso.
import {GUIA_PATH} from '@/config';
import type {AntiEstado,Decisao} from './anti-enxoval';
import {requireAcesso,signed} from './access.server';
import type {Db} from './workspace.server';

export async function loadAnti(db:Db,userId:string,email:unknown):Promise<AntiEstado>{
 await requireAcesso(email);
 const {data,error}=await db.from('anti_decisoes').select('item_key,decisao,preco').eq('user_id',userId).limit(15);if(error)throw new Error('Não foi possível carregar suas decisões.');
 const estado:AntiEstado={};for(const r of data)estado[r.item_key]={decisao:r.decisao as Decisao,preco:r.preco===null?null:Number(r.preco)};return estado;
}
export async function saveAntiFor(db:Db,userId:string,email:unknown,data:{item:number;decisao:Decisao;preco:number|null}){
 await requireAcesso(email);
 const {error}=await db.from('anti_decisoes').upsert({user_id:userId,item_key:data.item,decisao:data.decisao,preco:data.preco});if(error)throw new Error('Não foi possível salvar sua decisão.');return {ok:true as const};
}
export type AudioView={id:string;titulo:string;ouvir_quando:string;duracao:string;url:string|null;ouvido:boolean};
export async function loadAudios(db:Db,userId:string,email:unknown):Promise<AudioView[]>{
 await requireAcesso(email);
 const [a,o]=await Promise.all([db.from('audios').select('id,titulo,ouvir_quando,duracao,audio_url,ordem').order('ordem').limit(50),db.from('audio_ouvidos').select('audio_id').eq('user_id',userId).limit(50)]);
 if(a.error||o.error)throw new Error('Não foi possível carregar os áudios.');const ouvidos=new Set(o.data.map(r=>r.audio_id));
 return Promise.all(a.data.map(async r=>({id:r.id,titulo:r.titulo,ouvir_quando:r.ouvir_quando,duracao:r.duracao,url:await signed(r.audio_url),ouvido:ouvidos.has(r.id)})));
}
export async function setOuvidoFor(db:Db,userId:string,email:unknown,data:{id:string;ouvido:boolean}){
 await requireAcesso(email);
 const q=data.ouvido?db.from('audio_ouvidos').upsert({user_id:userId,audio_id:data.id}):db.from('audio_ouvidos').delete().eq('user_id',userId).eq('audio_id',data.id);
 const {error}=await q;if(error)throw new Error('Não foi possível salvar.');return {ok:true as const};
}
export type ComplementoView={id:string;codigo:string;titulo:string;descricao:string;liberado:boolean;url:string|null;link_compra:string};
export async function loadBiblioteca(db:Db,email:unknown):Promise<{guia:string|null;complementos:ComplementoView[]}>{
 const acesso=await requireAcesso(email);
 const {data,error}=await db.from('complementos').select('id,codigo,titulo,descricao,pdf_path,link_compra,ordem').order('ordem').limit(50);if(error)throw new Error('Não foi possível carregar a biblioteca.');
 const complementos=await Promise.all(data.map(async c=>{const liberado=acesso.isAdmin||acesso.produtos.includes(c.codigo);return {id:c.id,codigo:c.codigo,titulo:c.titulo,descricao:c.descricao,liberado,url:liberado?await signed(c.pdf_path,`${c.codigo}.pdf`):null,link_compra:c.link_compra};}));
 return {guia:await signed(GUIA_PATH,'guia-enxoval-minimalista.pdf'),complementos};
}
