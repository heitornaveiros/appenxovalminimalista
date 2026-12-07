import {createFileRoute,useNavigate} from '@tanstack/react-router';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useState,useEffect} from 'react';
import {toast} from 'sonner';
import {AppShell,PageTitle} from '@/components/app-shell';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Checkbox} from '@/components/ui/checkbox';
import {laundry,months,type Profile} from '@/lib/enxoval';
import {WorkspaceGate} from '@/components/workspace-gate';
import {DadosConta} from '@/components/dados-conta';
import {saveProfile} from '@/lib/workspace.functions';
import {LINK_PRIVACIDADE} from '@/config';
import {pageHead} from '@/lib/head';
export const Route=createFileRoute('/perfil')({head:()=>pageHead('Meu perfil','Data prevista, rotina de lavagem, orçamento e clima para personalizar o enxoval.'),component:Perfil});
function Perfil(){return <AppShell><PageTitle eyebrow="Perfil" title="Meu perfil" description="Usamos estes dados só para calcular o seu enxoval."/><WorkspaceGate needsProfile={false}>{w=><Form p={w.profile} expiraEm={w.acessoExpiraEm}/>}</WorkspaceGate></AppShell>;}
function Form({p,expiraEm}:{p:Profile;expiraEm:string|null}){const qc=useQueryClient();const navigate=useNavigate();
 const [f,setF]=useState({due_date:p.due_date??'',birth_month:p.birth_month,birth_year:p.birth_year,laundry_factor:p.laundry_factor,budget:p.budget,consent:!!p.consent_at});
 async function submit(e:React.FormEvent){e.preventDefault();try{await saveProfile({data:{...f,due_date:f.due_date||null,laundry_factor:Number(f.laundry_factor) as 0.8|1|1.25,climate:p.climate}});await qc.invalidateQueries({queryKey:['workspace']});toast.success('Perfil salvo.');navigate({to:'/inicio'});}catch(err){toast.error(err instanceof Error?err.message:'Não foi possível salvar.');}}
 return <>{expiraEm&&<p className="soft-card max-w-lg mb-4 text-sm">Seu acesso vai até <strong>{new Date(expiraEm).toLocaleDateString('pt-BR')}</strong>.</p>}<form onSubmit={submit} className="soft-card space-y-4 max-w-lg">
 <div className="space-y-2"><Label htmlFor="due">Data prevista do parto</Label><Input id="due" type="date" value={f.due_date} onChange={e=>setF({...f,due_date:e.target.value})}/></div>
 {!f.due_date&&<div className="grid grid-cols-2 gap-3"><div className="space-y-2"><Label htmlFor="m">Mês</Label><select id="m" className="border rounded-md h-11 w-full px-2 bg-card" value={f.birth_month} onChange={e=>setF({...f,birth_month:Number(e.target.value)})}>{months.map((m,i)=><option key={m} value={i+1}>{m}</option>)}</select></div><div className="space-y-2"><Label htmlFor="y">Ano</Label><Input id="y" type="number" value={f.birth_year} onChange={e=>setF({...f,birth_year:Number(e.target.value)})}/></div></div>}
 <div className="space-y-2"><Label htmlFor="l">Frequência de lavagem</Label><select id="l" className="border rounded-md h-11 w-full px-2 bg-card" value={f.laundry_factor} onChange={e=>setF({...f,laundry_factor:Number(e.target.value)})}>{laundry.map(l=><option key={l.label} value={l.factor}>{l.label}</option>)}</select></div>
 <div className="space-y-2"><Label htmlFor="b">Orçamento (R$)</Label><Input id="b" type="number" min={0} value={f.budget} onChange={e=>setF({...f,budget:Number(e.target.value)})}/></div>
 {!p.consent_at&&<div className="flex gap-2 items-start text-sm"><Checkbox id="consent" checked={f.consent} onCheckedChange={v=>setF({...f,consent:v===true})}/><span><label htmlFor="consent">Concordo com o uso destes dados para personalizar o app.</label> Leia a <a className="underline" href={LINK_PRIVACIDADE} target="_blank" rel="noopener noreferrer">Política de Privacidade</a>.</span></div>}
 <Button type="submit">Salvar perfil</Button></form>
 <section className="mt-8 max-w-lg"><h2 className="section-title mb-2">Seus dados</h2><p className="subheading text-sm mb-3">Baixe uma cópia de tudo o que guardamos ou apague sua conta de vez.</p><DadosConta/></section></>;}
