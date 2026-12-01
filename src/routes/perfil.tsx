import {createFileRoute,useNavigate} from '@tanstack/react-router';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useState,useEffect} from 'react';
import {toast} from 'sonner';
import {AppShell,PageTitle} from '@/components/app-shell';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Checkbox} from '@/components/ui/checkbox';
import {useSession} from '@/components/session';
import {supabase} from '@/integrations/supabase/client';
import {laundry,months,type Profile} from '@/lib/enxoval';
import {workspaceQuery} from '@/lib/workspace-query';
import {deleteMyAccount,saveProfile} from '@/lib/workspace.functions';
import {pageHead} from '@/lib/head';
export const Route=createFileRoute('/perfil')({head:()=>pageHead('Meu perfil','Data prevista, rotina de lavagem, orçamento e clima para personalizar o enxoval.'),component:Perfil});
function Perfil(){const {user,ready}=useSession();const navigate=useNavigate();const q=useQuery({...workspaceQuery,enabled:!!user});
 useEffect(()=>{if(ready&&!user)navigate({to:'/auth',replace:true});},[ready,user,navigate]);
 return <AppShell><PageTitle eyebrow="Perfil" title="Meu perfil" description="Usamos estes dados só para calcular o seu enxoval."/>{q.data?<Form p={q.data.profile} items={q.data.items}/>:<p className="subheading">Carregando...</p>}</AppShell>;}
function Form({p,items}:{p:Profile;items:unknown[]}){const qc=useQueryClient();const navigate=useNavigate();
 const [f,setF]=useState({due_date:p.due_date??'',birth_month:p.birth_month,birth_year:p.birth_year,laundry_factor:p.laundry_factor,budget:p.budget,consent:!!p.consent_at});
 async function submit(e:React.FormEvent){e.preventDefault();try{await saveProfile({data:{...f,due_date:f.due_date||null,laundry_factor:Number(f.laundry_factor) as 0.8|1|1.25,climate:p.climate}});await qc.invalidateQueries({queryKey:['workspace']});toast.success('Perfil salvo.');navigate({to:'/inicio'});}catch(err){toast.error(err instanceof Error?err.message:'Não foi possível salvar.');}}
 function exportData(){const url=URL.createObjectURL(new Blob([JSON.stringify({perfil:p,itens:items},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='meu-enxoval.json';a.click();URL.revokeObjectURL(url);}
 async function del(){if(window.prompt('Digite EXCLUIR para apagar sua conta')!=='EXCLUIR')return;try{await deleteMyAccount({data:{confirmation:'EXCLUIR'}});qc.clear();await supabase.auth.signOut();navigate({to:'/'});}catch{toast.error('Não foi possível excluir sua conta.');}}
 return <><form onSubmit={submit} className="soft-card space-y-4 max-w-lg">
 <div className="space-y-2"><Label htmlFor="due">Data prevista do parto</Label><Input id="due" type="date" value={f.due_date} onChange={e=>setF({...f,due_date:e.target.value})}/></div>
 {!f.due_date&&<div className="grid grid-cols-2 gap-3"><div className="space-y-2"><Label htmlFor="m">Mês</Label><select id="m" className="border rounded-md h-11 w-full px-2 bg-card" value={f.birth_month} onChange={e=>setF({...f,birth_month:Number(e.target.value)})}>{months.map((m,i)=><option key={m} value={i+1}>{m}</option>)}</select></div><div className="space-y-2"><Label htmlFor="y">Ano</Label><Input id="y" type="number" value={f.birth_year} onChange={e=>setF({...f,birth_year:Number(e.target.value)})}/></div></div>}
 <div className="space-y-2"><Label htmlFor="l">Frequência de lavagem</Label><select id="l" className="border rounded-md h-11 w-full px-2 bg-card" value={f.laundry_factor} onChange={e=>setF({...f,laundry_factor:Number(e.target.value)})}>{laundry.map(l=><option key={l.label} value={l.factor}>{l.label}</option>)}</select></div>
 <div className="space-y-2"><Label htmlFor="b">Orçamento (R$)</Label><Input id="b" type="number" min={0} value={f.budget} onChange={e=>setF({...f,budget:Number(e.target.value)})}/></div>
 {!p.consent_at&&<label className="flex gap-2 items-start text-sm"><Checkbox checked={f.consent} onCheckedChange={v=>setF({...f,consent:v===true})}/>Concordo em guardar estes dados para personalizar meu enxoval.</label>}
 <Button type="submit">Salvar perfil</Button></form>
 <div className="flex flex-wrap gap-2 mt-6"><Button variant="outline" onClick={exportData}>Baixar meus dados</Button><Button variant="ghost" onClick={del}>Excluir minha conta</Button></div></>;}
