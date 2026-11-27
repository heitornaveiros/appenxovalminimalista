export type Climate = 'Quente' | 'Frio';
export type Status = 'Pendente' | 'Comprado' | 'Ganho em Chá de Bebê';
export type Profile = { id: string; due_date: string | null; birth_month: number; birth_year: number; laundry_factor: number; budget: number; climate: Climate[]; consent_at: string | null; purchased_access: boolean };
export type Item = { id: string; category: string; name: string; quantity: number; priority: 'Essencial' | 'Opcional'; phase: number; price: number; note: string; status: Status; clothing_phase: number | null; custom: boolean };
export const months = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
export const seasons = ['Verão','Verão','Outono','Outono','Outono','Inverno','Inverno','Inverno','Primavera','Primavera','Primavera','Verão'];
export const defaultClimate: Climate[] = ['Quente','Quente','Frio','Frio','Frio','Frio','Frio','Frio','Quente','Quente','Quente','Quente'];
export const laundry = [{ label:'Todo dia', factor:0.8 },{ label:'A cada 2 dias',factor:1 },{ label:'2x por semana',factor:1.25 }];
export const pieces = [
  { name:'Body manga curta', tip:'Gola envelope: se vazar, sai pelos pés. Evite botão de pressão nas costas.', hot:[4,6,5,4], cold:[1,3,2,2] },
  { name:'Body manga longa', tip:'Gola envelope: se vazar, sai pelos pés. Evite botão de pressão nas costas.', hot:[2,2,2,2], cold:[4,6,5,4] },
  { name:'Mijão com pé', tip:'Fecho na frente e pé sem costura saliente.', hot:[1,2,2,1], cold:[3,5,4,3] },
  { name:'Mijão sem pé (calça)', tip:'Cós macio, sem elástico apertado.', hot:[2,3,3,3], cold:[1,1,1,1] },
  { name:'Macacão com zíper duplo', tip:'Zíper de dois sentidos: abre de baixo para cima.', hot:[3,4,3,3], cold:[3,5,4,3] },
  { name:'Meias (pares)', tip:'Compre todas iguais.', hot:[2,3,3,3], cold:[4,6,5,4] },
];
export const sizes = [{name:'RN',offset:0,age:'0 a 1 mês',phase:1},{name:'P',offset:2,age:'1 a 3 meses',phase:1},{name:'M',offset:5,age:'3 a 6 meses',phase:2},{name:'G',offset:8,age:'6 a 9 meses',phase:2}];
export function calculateClothes(month: number, factor: number, climate = defaultClimate) {
  return sizes.map((size,index) => {
    const useMonth = (month - 1 + size.offset) % 12;
    const weather = climate[useMonth] ?? defaultClimate[useMonth] ?? 'Frio';
    const quantities = pieces.map(piece => Math.ceil(Number(((weather === 'Quente' ? piece.hot[index] : piece.cold[index]) ?? 0) * factor).toFixed(4) as unknown as number));
    // Round the multiplication before ceiling to avoid floating-point boundary errors.
    const counts = pieces.map(piece => Math.ceil(Math.round(((weather === 'Quente' ? piece.hot[index] : piece.cold[index]) ?? 0) * factor * 10000) / 10000));
    return {...size, month:useMonth+1, season:seasons[useMonth] ?? '', climate:weather, quantities:counts,total:counts.reduce((a,b)=>a+b,0)};
  });
}
export const categories = ['Roupas','Higiene/Banho','Quarto/Sono','Amamentação','Passeio'];
type Seed = [string,string,number,'Essencial'|'Opcional',number,number,string?];
const seeds: Seed[] = [
 ['Roupas','Roupas RN + P (peças)',36,'Essencial',1,22,'Lave tudo com sabão neutro antes do parto'],
 ['Roupas','Roupas M + G (peças)',35,'Essencial',2,25,'Compre depois ou peça no chá de bebê'],
 ['Higiene/Banho','Banheira simples',1,'Essencial',1,80,'Dispensa suporte e trocador acoplados'],
 ['Higiene/Banho','Toalha de banho com capuz',2,'Essencial',1,40],
 ['Higiene/Banho','Fraldas RN (pacote)',2,'Essencial',1,35,'Compre pouco: o bebê pode nascer grande'],
 ['Higiene/Banho','Fraldas P (pacote)',3,'Essencial',2,40,'Compre quando souber o peso'],
 ['Higiene/Banho','Lenço umedecido sem perfume (pacote)',3,'Essencial',1,15],
 ['Higiene/Banho','Sabonete líquido neutro',1,'Essencial',1,25],
 ['Higiene/Banho','Pomada para assadura',1,'Essencial',1,30,'Peça a indicação do pediatra'],
 ['Higiene/Banho','Cortador de unha ou lixa para bebê',1,'Essencial',1,20],
 ['Higiene/Banho','Termômetro clínico digital',1,'Essencial',1,40],
 ['Higiene/Banho','Panos multiuso (fraldinhas de pano)',6,'Essencial',1,12],
 ['Quarto/Sono','Berço com certificação do Inmetro',1,'Essencial',1,700,'Liso e sem enfeites'],
 ['Quarto/Sono','Colchão firme, do tamanho exato do berço',1,'Essencial',1,250,'Sem vão entre o colchão e a grade'],
 ['Quarto/Sono','Lençol com elástico',3,'Essencial',1,40],
 ['Quarto/Sono','Saco de dormir (sleep sack) para a estação',2,'Opcional',1,90,'Alternativa a cobertas soltas no berço'],
 ['Quarto/Sono','Cômoda com trocador, ou trocador portátil',1,'Opcional',1,400],
 ['Quarto/Sono','Luz noturna de luz baixa',1,'Opcional',1,40],
 ['Quarto/Sono','Babá eletrônica simples (só áudio)',1,'Opcional',2,200],
 ['Amamentação','Sutiã de amamentação',3,'Essencial',1,60],
 ['Amamentação','Camisola ou pijama aberto na frente',2,'Essencial',1,70],
 ['Amamentação','Absorvente de seio (caixa)',1,'Opcional',1,30],
 ['Amamentação','Almofada de amamentação',1,'Opcional',1,120],
 ['Amamentação','Poltrona ou cadeira com apoio para a madrugada',1,'Opcional',2,600],
 ['Amamentação','Creme de lanolina para os mamilos',1,'Opcional',2,45],
 ['Amamentação','Bomba tira-leite manual',1,'Opcional',2,100,'Compre só se precisar'],
 ['Amamentação','Potes ou saquinhos para armazenar leite',1,'Opcional',2,40],
 ['Amamentação','Mamadeira com bico',2,'Opcional',2,40],
 ['Passeio','Bebê-conforto ou cadeirinha de carro (Inmetro)',1,'Essencial',1,600,'Obrigatório por lei, inclusive na saída da maternidade'],
 ['Passeio','Carrinho leve e dobrável',1,'Essencial',2,600,'Muita gente ganha no chá'],
 ['Passeio','Sling ou canguru ergonômico',1,'Opcional',2,150],
 ['Passeio','Bolsa de passeio',1,'Opcional',1,100,'Uma mochila que você já tem serve'],
];
export const initialItems: Item[] = seeds.map(([category,name,quantity,priority,phase,price,note],i)=>({id:`base-${i+1}`,category,name,quantity,priority,phase,price,note:note ?? '',status:'Pendente',clothing_phase:category==='Roupas'?phase:null,custom:false}));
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