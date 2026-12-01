import {createFileRoute} from '@tanstack/react-router';
import {useQueryClient} from '@tanstack/react-query';
import {useState} from 'react';
import {toast} from 'sonner';
import {AppShell,PageTitle} from '@/components/app-shell';
import {WorkspaceGate} from '@/components/workspace-gate';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {calculateClothes,categories,effectiveItems,money,type Item,type Status} from '@/lib/enxoval';
import {saveItem} from '@/lib/workspace.functions';
import {pageHead} from '@/lib/head';
export const Route=createFileRoute('/compras')({head:()=>pageHead('Compras','Lista de compras do enxoval com prioridades, status e orçamento.'),component:Compras});
const statuses:Status[]=['Pendente','Comprado','Ganho em Chá de Bebê'];
function Compras(){const qc=useQueryClient();const [cat,setCat]=useState('Todas');const [name,setName]=useState('');
 async function save(item:Item,deleted=false){try{await saveItem({data:{item,deleted}});await qc.invalidateQueries({queryKey:['workspace']});}catch(e){toast.error(e instanceof Error?e.message:'Não foi possível salvar.');}}
 return <AppShell><PageTitle eyebrow="Compras" title="Lista de compras" description="Essenciais primeiro. Marque o que já chegou."/><WorkspaceGate>{w=>{const items=effectiveItems(w.items,calculateClothes(w.profile.birth_month,w.profile.laundry_factor,w.profile.climate)).filter(i=>cat==='Todas'||i.category===cat);
 return <><div className="flex flex-wrap gap-2 mb-5">{['Todas',...categories].map(c=><Button key={c} size="sm" variant={c===cat?'default':'outline'} onClick={()=>setCat(c)}>{c}</Button>)}</div>
 <form className="flex gap-2 mb-5" onSubmit={e=>{e.preventDefault();if(!name.trim())return;save({id:`custom-${crypto.randomUUID()}`,category:cat==='Todas'?'Passeio':cat,name:name.trim(),quantity:1,priority:'Opcional',phase:1,price:0,note:'',status:'Pendente',clothing_phase:null,custom:true});setName('');}}><Input placeholder="Adicionar item próprio" value={name} onChange={e=>setName(e.target.value)}/><Button type="submit">Adicionar</Button></form>
 <div className="space-y-3">{items.map(i=><div key={i.id} className="soft-card flex flex-wrap items-center justify-between gap-3"><div><p className="font-medium">{i.name} · {i.quantity}</p><p className="stat-note mt-0">{i.category} · {i.priority} · {money(i.price*i.quantity)}</p></div><div className="flex gap-2"><select aria-label="Status" className="border rounded-md px-2 h-11 bg-card" value={i.status} onChange={e=>save({...i,status:e.target.value as Status})}>{statuses.map(s=><option key={s}>{s}</option>)}</select>{i.custom&&<Button variant="ghost" onClick={()=>save(i,true)}>Remover</Button>}</div></div>)}</div></>;}}</WorkspaceGate></AppShell>;}
