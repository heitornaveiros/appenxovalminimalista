import {describe,it,expect} from 'vitest';
import roupasData from '@/data/roupas.json';
import antiData from '@/data/anti_enxoval.json';
import comprasData from '@/data/compras.json';
import {pieces,sizes,laundry,months,defaultClimate,categories,initialItems} from '@/lib/enxoval';
import {antiItems} from '@/lib/anti-enxoval';
import {semPlanilha} from '@/lib/texto';

describe('Dados vindos dos JSON',()=>{
 it('6 peças com as dicas de roupas.json',()=>{
  expect(pieces).toHaveLength(6);
  for(const p of pieces)expect(p.tip).toBe((roupasData.dicas_pecas as Record<string,string>)[p.name]);
 });
 it('tamanhos, lavagem, meses e clima',()=>{
  expect(sizes.map(s=>[s.name,s.offset,s.phase])).toEqual([['RN',0,1],['P',2,1],['M',5,2],['G',8,2]]);
  expect(laundry).toEqual([{label:'Todo dia',factor:0.8},{label:'A cada 2 dias',factor:1},{label:'2x por semana',factor:1.25}]);
  expect(months[6]).toBe('Julho');expect(defaultClimate[6]).toBe('Frio');expect(defaultClimate[0]).toBe('Quente');
 });
 it('itens de compra e categorias',()=>{
  expect(initialItems).toHaveLength(comprasData.itens.length);
  expect(categories).toEqual(['Roupas','Higiene/Banho','Quarto/Sono','Amamentação','Passeio']);
  expect(initialItems.filter(i=>i.clothing_phase).map(i=>i.clothing_phase)).toEqual([1,2]);
 });
 it('15 ralos com os textos completos',()=>{
  expect(antiItems).toHaveLength(15);
  expect(antiItems[0]?.porque).toBe(antiData[0]?.por_que_riscar);
 });
 it('nenhum texto exibido cita a planilha',()=>{
  const textos=[...initialItems.flatMap(i=>[i.name,i.note]),...antiItems.flatMap(i=>[i.porque,i.lugar]),...pieces.map(p=>p.tip)];
  for(const t of textos)expect(t).not.toMatch(/\bAba\b|planilha/i);
 });
 it('troca "Aba 1" por "módulo Roupas" com o artigo certo',()=>{
  expect(semPlanilha('Ajuste as quantidades na Aba 1.')).toBe('Ajuste as quantidades no módulo Roupas.');
  expect(semPlanilha('Roupas RN + P (total de peças da Aba 1)')).toBe('Roupas RN + P (total de peças do módulo Roupas)');
  expect(semPlanilha('Use a Aba 1: poucas peças RN')).toBe('Use o módulo Roupas: poucas peças RN');
  expect(semPlanilha('Use as quantidades da aba Roupas')).toBe('Use as quantidades do módulo Roupas');
 });
});
