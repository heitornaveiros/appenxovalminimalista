import {createFileRoute} from '@tanstack/react-router';
import {useQueryClient} from '@tanstack/react-query';
import {useState} from 'react';
import {toast} from 'sonner';
import {AppShell,PageTitle} from '@/components/app-shell';
import {WorkspaceGate} from '@/components/workspace-gate';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {calculateClothes,categories,effectiveItems,money,type Item} from '@/lib/enxoval';
import {StatusChip} from '@/components/status-chip';
import {saveItem} from '@/lib/workspace.functions';
import {pageHead} from '@/lib/head';
export const Route=createFileRoute('/compras')({head:()=>pageHead('Compras','Lista de compras do enxoval com prioridades, status e orçamento.'),component:Compras});
function Compras(){const qc=useQueryClient();const [cat,setCat]=useState('Todas');const [name,setName]=useState('');
 async function save(item:Item,deleted=false){try{await saveItem({data:{item,deleted}});await qc.invalidateQueries({queryKey:['workspace']});}catch(e){toast.error(e instanceof Error?e.message:'Não foi possível salvar.');}}
 return <AppShell><PageTitle eyebrow="Compras" title="Lista de compras" description="Essenciais primeiro. Marque o que já chegou."/><WorkspaceGate>{w=>{const items=effectiveItems(w.items,calculateClothes(w.profile.birth_month,w.profile.laundry_factor,w.profile.climate)).filter(i=>cat==='Todas'||i.category===cat);
 return <><div className="flex flex-wrap gap-2 mb-5">{['Todas',...categories].map(c=><Button key={c} size="sm" variant={c===cat?'default':'outline'} onClick={()=>setCat(c)}>{c}</Button>)}</div>
 <form className="flex gap-2 mb-5" onSubmit={e=>{e.preventDefault();if(!name.trim())return;save({id:`custom-${crypto.randomUUID()}`,category:cat==='Todas'?'Passeio':cat,name:name.trim(),quantity:1,priority:'Opcional',phase:1,price:0,note:'',status:'Pendente',clothing_phase:null,custom:true});setName('');}}><Input placeholder="Adicionar item próprio" value={name} onChange={e=>setName(e.target.value)}/><Button type="submit">Adicionar</Button></form>
 <div className="space-y-3">{items.map(i=><div key={i.id} className="soft-card flex flex-wrap items-center justify-between gap-3"><div><p className="font-medium">{i.name} · {i.quantity}</p><p className="stat-note mt-1 flex flex-wrap items-center gap-2"><span className={`ns-badge ns-badge--${i.priority==='Essencial'?'essencial':'opcional'}`}>{i.priority}</span>{i.category} · {money(i.price*i.quantity)}</p></div><div className="flex items-center gap-2"><StatusChip value={i.status} onChange={status=>save({...i,status})}/>{i.custom&&<Button variant="ghost" onClick={()=>save(i,true)}>Remover</Button>}</div></div>)}</div></>;}}</WorkspaceGate></AppShell>;}
