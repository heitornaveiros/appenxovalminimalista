import {z} from 'zod';
import {DIA_MS,DURACAO_ACESSO_DIAS,hasPrincipal} from './access-rules';
export const PRODUTOS=['principal','mala','farmacinha'] as const;
export type Produto=typeof PRODUTOS[number];
export type StatusComprador='ativo'|'reembolsado'|'bloqueado';
const schema=z.object({email:z.string().trim().email().max(255),nome:z.string().trim().max(200).optional().default(''),evento:z.enum(['compra_aprovada','reembolso']),produtos:z.array(z.string().max(60)).max(20).optional().default([]),transacao_id:z.string().trim().min(1).max(200)});
export type EventoCompra={email:string;nome:string;evento:'compra_aprovada'|'reembolso';produtos:Produto[];transacao_id:string};
// ADAPTE AQUI: converta o JSON da sua plataforma de pagamento para {email, nome, evento, produtos, transacao_id}.
// Ex.: const p={email:raw.buyer.email,nome:raw.buyer.name,evento:raw.status==='approved'?'compra_aprovada':'reembolso',produtos:[MAPA[raw.product.id]],transacao_id:raw.transaction};
// transacao_id é o id da venda na plataforma; o evento entra como prefixo, então compra e reembolso da mesma venda não colidem.
export function mapearPayload(raw:unknown):EventoCompra{
 const p=schema.parse(raw);
 return {email:p.email.toLowerCase(),nome:p.nome,evento:p.evento,produtos:p.produtos.map(x=>x.trim().toLowerCase()).filter((x):x is Produto=>(PRODUTOS as readonly string[]).includes(x)),transacao_id:`${p.evento}:${p.transacao_id}`};
}
export type EstadoComprador={status:StatusComprador;produtos:string[];acesso_iniciado_em:string|null;acesso_expira_em:string|null};
/**
 * Regras do acesso anual (docs/app-spec.md):
 * - compra com o principal: acesso ativo soma 365 dias ao fim atual; sem acesso ativo, começa agora e vai até agora + 365.
 * - compra só de complemento (bump): adiciona o produto, sem mexer no prazo.
 * - reembolso do principal (ou sem produto informado): status reembolsado e expiração = agora.
 * - reembolso só de complemento: retira aquele produto e mantém o acesso.
 * A idempotência (mesmo transacao_id) é garantida antes, na rota, pela tabela transacoes_webhook.
 */
export function aplicarEvento(atual:EstadoComprador|null,ev:EventoCompra,agora:Date=new Date()):EstadoComprador{
 const produtos=atual?.produtos??[];
 const base:EstadoComprador=atual??{status:'ativo',produtos:[],acesso_iniciado_em:null,acesso_expira_em:null};
 const agoraIso=agora.toISOString();
 if(ev.evento==='compra_aprovada'){
  const proximo:EstadoComprador={...base,status:base.status==='bloqueado'?'bloqueado':'ativo',produtos:[...new Set([...produtos,...ev.produtos])]};
  if(!ev.produtos.includes('principal'))return {...proximo,status:atual?atual.status:'ativo'};
  const ano=DURACAO_ACESSO_DIAS*DIA_MS;
  if(atual&&hasPrincipal(false,atual,agora)&&atual.acesso_expira_em)return {...proximo,acesso_expira_em:new Date(new Date(atual.acesso_expira_em).getTime()+ano).toISOString()};
  return {...proximo,acesso_iniciado_em:agoraIso,acesso_expira_em:new Date(agora.getTime()+ano).toISOString()};
 }
 const reembolsaPrincipal=ev.produtos.length===0||ev.produtos.includes('principal');
 const restantes=ev.produtos.length===0?produtos.filter(p=>p!=='principal'):produtos.filter(p=>!(ev.produtos as string[]).includes(p));
 if(!reembolsaPrincipal)return {...base,produtos:restantes};
 return {...base,status:'reembolsado',produtos:restantes,acesso_expira_em:agoraIso};
}
