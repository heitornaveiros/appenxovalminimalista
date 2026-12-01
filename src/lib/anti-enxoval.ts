export type AntiTipo='Segurança'|'Dinheiro'|'Praticidade';
export type Decisao='evitar'|'tenho'|'decidindo';
export type AntiItem={id:number;nome:string;tipo:AntiTipo;preco:number;porque:string;lugar:string};
const raw:[string,AntiTipo,number,string,string][]=[
['Kit de berço com protetores e almofadas','Segurança',400,'Risco de sufocamento','Berço liso e lençol justo'],
['Ninho redutor para dormir','Segurança',180,'Superfície macia e funda não é lugar de sono','Berço firme e vazio'],
['Posicionadores e travesseiros de sono','Segurança',120,'Não recomendados nas orientações de sono seguro','Barriga para cima em superfície plana; refluxo é assunto do pediatra'],
['Aquecedor de lenço umedecido','Dinheiro',150,'Resseca os lenços e ocupa tomada','Lenço em temperatura ambiente'],
['Sapatos rígidos de recém-nascido','Dinheiro',90,'O bebê não anda','Meias e botinhas macias'],
['Termômetro de banheira sofisticado','Dinheiro',60,'A água se testa com o dorso do cotovelo','Um modelo simples, se quiser'],
['Excesso de bodies tamanho RN','Dinheiro',400,'Duram poucas semanas','Use as quantidades da aba Roupas'],
['Banheira de luxo com trocador e suporte','Dinheiro',250,'Ocupa espaço e o uso é curto','Banheira simples'],
['Esterilizador elétrico de mamadeira','Dinheiro',200,'Só compensa com mamadeira diária','Fervura em panela'],
['Aspirador nasal elétrico','Praticidade',200,'Caro e difícil de higienizar','Soro fisiológico e orientação do pediatra'],
['Babá eletrônica com câmera Wi-Fi','Dinheiro',500,'Nos primeiros meses o bebê dorme no quarto dos pais','Modelo simples de áudio, se precisar'],
['Kit de decoração temática','Dinheiro',800,'Custa mais que o berço','1 ou 2 peças de afeto e paleta neutra'],
['Balanço elétrico de última geração','Dinheiro',700,'Caro, uso curto, e superfície inclinada não é para dormir','Colo ou sling'],
['Roupas de festa para o bebê','Praticidade',250,'Botões nas costas e laços','Macacão com zíper duplo'],
['Estoque de fraldas RN','Dinheiro',210,'Ninguém prevê o peso de nascimento','1 ou 2 pacotes e depois o P'],
];
export const antiItems:AntiItem[]=raw.map(([nome,tipo,preco,porque,lugar],i)=>({id:i+1,nome,tipo,preco,porque,lugar}));
export type AntiEstado=Record<number,{decisao:Decisao;preco:number|null}>;
export function antiSummary(estado:AntiEstado){
 const preco=(i:AntiItem)=>estado[i.id]?.preco??i.preco;
 const evitados=antiItems.filter(i=>estado[i.id]?.decisao==='evitar');
 return {potencial:antiItems.reduce((a,i)=>a+preco(i),0),confirmada:evitados.reduce((a,i)=>a+preco(i),0),evitados:evitados.length,total:antiItems.length};
}
