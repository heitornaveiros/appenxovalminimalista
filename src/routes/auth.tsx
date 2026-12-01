import {createFileRoute,useNavigate} from '@tanstack/react-router';
import {useEffect,useState} from 'react';
import {toast} from 'sonner';
import {AppShell,PageTitle} from '@/components/app-shell';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {supabase} from '@/integrations/supabase/client';
import {useSession} from '@/components/session';
import {pageHead} from '@/lib/head';
export const Route=createFileRoute('/auth')({head:()=>pageHead('Entrar','Receba um link de acesso no seu e-mail para abrir seu enxoval.'),component:Auth});
function Auth(){const [email,setEmail]=useState('');const [sent,setSent]=useState(false);const [busy,setBusy]=useState(false);const {user}=useSession();const navigate=useNavigate();
 useEffect(()=>{if(user)navigate({to:'/inicio',replace:true});},[user,navigate]);
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:`${window.location.origin}/inicio`}});setBusy(false);if(error){toast.error('Não foi possível enviar o link. Confira o e-mail.');return;}setSent(true);}
 return <AppShell><PageTitle eyebrow="Sua conta" title="Entrar" description="Enviamos um link de acesso para o seu e-mail. Sem senha."/>
 <div className="soft-card max-w-md">{sent?<p>Pronto. Abra o link que enviamos para <strong>{email}</strong>.</p>:<form onSubmit={submit} className="space-y-4"><div className="space-y-2"><Label htmlFor="email">E-mail</Label><Input id="email" type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></div><Button type="submit" disabled={busy} className="w-full">{busy?'Enviando...':'Receber link de acesso'}</Button></form>}</div></AppShell>;}
