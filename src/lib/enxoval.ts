import roupasData from '@/data/roupas.json';
import mesesData from '@/data/meses.json';
import comprasData from '@/data/compras.json';
import {semPlanilha} from './texto';
// Fonte de verdade dos números e textos: src/data/*.json (cópia de enxoval-minimalista-pacote/.../data).
export type Climate = 'Quente' | 'Frio';
export type Status = 'Pendente' | 'Comprado' | 'Ganho em Chá de Bebê';
export type Profile = { id: string; due_date: string | null; birth_month: number; birth_year: number; laundry_factor: number; budget: number; climate: Climate[]; consent_at: string | null; purchased_access: boolean };
export type Item = { id: string; category: string; name: string; quantity: number; priority: 'Essencial' | 'Opcional'; phase: number; price: number; note: string; status: Status; clothing_phase: number | null; custom: boolean };
type SizeName = 'RN'|'P'|'M'|'G';
type Roupas = { tamanhos: SizeName[]; fase: Record<SizeName,number>; deslocamento_meses: Record<SizeName,number>; idade_aproximada: Record<SizeName,string>; base_quente: Record<string,number[]>; base_frio: Record<string,number[]>; fatores_lavagem: Record<string,number>; dicas_pecas: Record<string,string> };
const roupas = roupasData as Roupas;
const meses = mesesData as { mes: string; estacao: string; clima: Climate }[];
export const months = meses.map(m=>m.mes);
export const seasons = meses.map(m=>m.estacao);
export const defaultClimate: Climate[] = meses.map(m=>m.clima);
export const laundry = Object.entries(roupas.fatores_lavagem).map(([label,factor])=>({label,factor}));
export const pieces = Object.keys(roupas.base_quente).map(name=>({name,tip:roupas.dicas_pecas[name]??'',hot:roupas.base_quente[name]??[],cold:roupas.base_frio[name]??[]}));
export const sizes = roupas.tamanhos.map(name=>({name,offset:roupas.deslocamento_meses[name],age:roupas.idade_aproximada[name],phase:roupas.fase[name]}));
export function calculateClothes(month: number, factor: number, climate = defaultClimate) {
  return sizes.map((size,index) => {
    const useMonth = (month - 1 + size.offset) % 12;
    const weather = climate[useMonth] ?? defaultClimate[useMonth] ?? 'Frio';
    // qtd = ceil(round(base × fator, 4)): arredonda antes de subir para evitar erro de ponto flutuante.
    const counts = pieces.map(piece => Math.ceil(Math.round(((weather === 'Quente' ? piece.hot[index] : piece.cold[index]) ?? 0) * factor * 10000) / 10000));
    return {...size, month:useMonth+1, season:seasons[useMonth] ?? '', climate:weather, quantities:counts,total:counts.reduce((a,b)=>a+b,0)};
  });
}
type ItemCompra = { categoria: string; item: string; quantidade: number | string; prioridade: 'Essencial'|'Opcional'; fase: number; preco_unitario: number; status_inicial: Status; observacao: string };
const itensCompra = comprasData.itens as ItemCompra[];
export const categories = [...new Set(itensCompra.map(i=>i.categoria))];
const fasePorCalculadora: Record<string,number> = {calculadora_fase1:1,calculadora_fase2:2};
// Itens iniciais do painel de compras. Roupas: a quantidade vem da calculadora (effectiveItems).
export const initialItems: Item[] = itensCompra.map((it,i)=>{const clothing=typeof it.quantidade==='string'?fasePorCalculadora[it.quantidade]??null:null;return {id:`base-${i+1}`,category:it.categoria,name:semPlanilha(it.item),quantity:typeof it.quantidade==='number'?it.quantidade:0,priority:it.prioridade,phase:it.fase,price:it.preco_unitario,note:semPlanilha(it.observacao),status:it.status_inicial,clothing_phase:clothing,custom:false};});
export const demoProfile: Profile = {id:'demo',due_date:null,birth_month:7,birth_year:2027,laundry_factor:1,budget:5000,climate:defaultClimate,consent_at:null,purchased_access:false};
export function effectiveItems(items: Item[], clothes: ReturnType<typeof calculateClothes>) { return items.map(item=>({...item,quantity:item.clothing_phase ? clothes.filter(c=>c.phase===item.clothing_phase).reduce((a,c)=>a+c.total,0) : item.quantity})); }
export function shoppingSummary(items: Item[], budget:number) {
 const sum=(filter:(i:Item)=>boolean)=>items.filter(filter).reduce((a,i)=>a+i.quantity*i.price,0);
 const essential=items.filter(i=>i.priority==='Essencial');
 const purchased=sum(i=>i.status==='Comprado'); const pending=sum(i=>i.priority==='Essencial'&&i.status==='Pendente');
 return {total:sum(()=>true),essentials:sum(i=>i.priority==='Essencial'),purchased,gifted:sum(i=>i.status==='Ganho em Chá de Bebê'),pending,balance:budget-purchased-pending,progress:essential.length?Math.round(100*essential.filter(i=>i.status!=='Pendente').length/essential.length):0,ready:essential.filter(i=>i.status!=='Pendente').length,essentialCount:essential.length};
}
export const money=(n:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(n);
export function pregnancy(dueDate:string, now = new Date()) {
 const due=new Date(`${dueDate}T12:00:00`);const today=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12);const start=new Date(due);start.setDate(start.getDate()-280);const deadline=new Date(due);deadline.setDate(deadline.getDate()-35);
 return {week:Math.min(42,Math.max(0,Math.floor((today.getTime()-start.getTime())/86400000/7))),deadline,days:Math.ceil((deadline.getTime()-today.getTime())/86400000)};
}