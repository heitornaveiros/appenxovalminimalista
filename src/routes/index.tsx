import {createFileRoute,Link} from '@tanstack/react-router';
import {Shirt,ShoppingBag,Leaf} from 'lucide-react';
import {AppShell,PageTitle} from '@/components/app-shell';
import {Button} from '@/components/ui/button';
import {pageHead} from '@/lib/head';
export const Route=createFileRoute('/')({head:()=>pageHead('Seu enxoval com calma','Calcule roupas por tamanho e clima, organize compras e evite excessos no enxoval do bebê.'),component:Index});
function Index(){return <AppShell><PageTitle eyebrow="Bem-vinda" title="Menos excesso. Mais carinho." description="Um enxoval enxuto, calculado para o mês de nascimento, o clima e a sua rotina de lavagem."/>
<div className="modules-grid mb-8">{[{i:Shirt,t:'Roupas',d:'Quantidades por tamanho e estação.'},{i:ShoppingBag,t:'Compras',d:'Lista com prioridades e orçamento.'},{i:Leaf,t:'Anti-Enxoval',d:'O que você pode deixar de comprar.'}].map(m=><div key={m.t} className="soft-card module-card"><span className="icon-box"><m.i size={20}/></span><h3>{m.t}</h3><p>{m.d}</p></div>)}</div>
<Button asChild size="lg"><Link to="/auth">Começar meu enxoval</Link></Button></AppShell>;}
