import {z} from 'zod';
export const PRODUTOS=['principal','mala','farmacinha'] as const;
export type Produto=typeof PRODUTOS[number];
export type StatusComprador='ativo'|'reembolsado'|'bloqueado';
const schema=z.object({email:z.string().trim().email().max(255),nome:z.string().trim().max(200).optional().default(''),evento:z.enum(['compra_aprovada','reembolso']),produtos:z.array(z.string().max(60)).max(20).optional().default([])});
export type EventoCompra={email:string;nome:string;evento:'compra_aprovada'|'reembolso';produtos:Produto[]};
// ADAPTE AQUI: converta o JSON da sua plataforma de pagamento para {email, nome, evento, produtos}.
// Ex.: const p={email:raw.buyer.email,nome:raw.buyer.name,evento:raw.status==='approved'?'compra_aprovada':'reembolso',produtos:[MAPA[raw.product.id]]};
export function mapearPayload(raw:unknown):EventoCompra{
 const p=schema.parse(raw);
 return {email:p.email.toLowerCase(),nome:p.nome,evento:p.evento,produtos:p.produtos.map(x=>x.trim().toLowerCase()).filter((x):x is Produto=>(PRODUTOS as readonly string[]).includes(x))};
}
export function aplicarEvento(atual:{status:StatusComprador;produtos:string[]}|null,ev:EventoCompra):{status:StatusComprador;produtos:string[]}{
 const produtos=atual?.produtos??[];
 if(ev.evento==='compra_aprovada')return {status:atual?.status==='bloqueado'?'bloqueado':'ativo',produtos:[...new Set([...produtos,...ev.produtos])]};
 if(!atual)return {status:'reembolsado',produtos:ev.produtos};
 if(ev.produtos.length===0||ev.produtos.includes('principal'))return {status:'reembolsado',produtos};
 return {status:atual.status,produtos:produtos.filter(p=>!ev.produtos.includes(p as Produto))};
}
