import antiData from '@/data/anti_enxoval.json';
import {semPlanilha} from './texto';
// Fonte de verdade: src/data/anti_enxoval.json (cópia do pacote de contexto).
export type AntiTipo='Segurança'|'Dinheiro'|'Praticidade';
export type Decisao='evitar'|'tenho'|'decidindo';
export type AntiItem={id:number;nome:string;tipo:AntiTipo;preco:number;porque:string;lugar:string};
type Ralo={n:number;ralo:string;tipo:AntiTipo;por_que_riscar:string;o_que_fazer:string;preco_referencia:number};
export const antiItems:AntiItem[]=(antiData as Ralo[]).map(r=>({id:r.n,nome:r.ralo,tipo:r.tipo,preco:r.preco_referencia,porque:semPlanilha(r.por_que_riscar),lugar:semPlanilha(r.o_que_fazer)}));
export type AntiEstado=Record<number,{decisao:Decisao;preco:number|null}>;
export function antiSummary(estado:AntiEstado){
 const preco=(i:AntiItem)=>estado[i.id]?.preco??i.preco;
 const evitados=antiItems.filter(i=>estado[i.id]?.decisao==='evitar');
 return {potencial:antiItems.reduce((a,i)=>a+preco(i),0),confirmada:evitados.reduce((a,i)=>a+preco(i),0),evitados:evitados.length,total:antiItems.length};
}
