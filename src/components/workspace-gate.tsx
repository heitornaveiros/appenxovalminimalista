import {useQuery} from '@tanstack/react-query';
import {Link} from '@tanstack/react-router';
import {useEffect,useState,type ReactNode} from 'react';
import {X} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {useSession} from './session';
import {supabase} from '@/integrations/supabase/client';
import {EMAIL_SUPORTE,LINK_RENOVACAO} from '@/config';
import {workspaceQuery} from '@/lib/workspace-query';
import {avisoRenovacaoVisivel,AVISO_DISPENSADO_KEY} from '@/lib/access-rules';
import type {Workspace} from '@/lib/workspace.functions';
import {DadosConta} from './dados-conta';

const dataBR=(iso:string)=>new Date(iso).toLocaleDateString('pt-BR');

function Bloqueio({titulo,texto,acao}:{titulo:string;texto:ReactNode;acao:ReactNode}){
 return <div className="soft-card max-w-lg" role="alert"><h2 className="section-title mb-2">{titulo}</h2><p className="subheading mb-4">{texto}</p>{acao}
  <div className="border-t mt-6 pt-4"><p className="text-sm subheading mb-3">Seus dados continuam disponíveis para você baixar ou apagar.</p><DadosConta/></div></div>;
}
const sair=async()=>{await supabase.auth.signOut();window.location.assign('/auth');};

/** Banner dos últimos 30 dias de acesso, dispensável por 7 dias. */
function AvisoRenovacao({expiraEm}:{expiraEm:string|null}){
 const [dispensadoEm,setDispensadoEm]=useState<string|null>(null);const [pronto,setPronto]=useState(false);
 useEffect(()=>{try{setDispensadoEm(window.localStorage.getItem(AVISO_DISPENSADO_KEY));}catch{/* sem localStorage */}setPronto(true);},[]);
 if(!pronto||!avisoRenovacaoVisivel(expiraEm,dispensadoEm,new Date())||!expiraEm)return null;
 const dispensar=()=>{const agora=new Date().toISOString();try{window.localStorage.setItem(AVISO_DISPENSADO_KEY,agora);}catch{/* sem localStorage */}setDispensadoEm(agora);};
 return <div className="soft-card mb-5 flex items-start gap-3" role="status"><p className="flex-1 text-sm">Seu acesso vai até {dataBR(expiraEm)}. Se quiser continuar depois disso, <a className="underline" href={LINK_RENOVACAO}>renove o acesso</a>.</p><Button variant="ghost" size="icon" aria-label="Dispensar aviso por 7 dias" onClick={dispensar}><X/></Button></div>;
}

export function WorkspaceGate({children,needsProfile=true}:{children:(w:Workspace)=>ReactNode;needsProfile?:boolean}){
 const {user,ready}=useSession();
 const q=useQuery({...workspaceQuery,enabled:!!user});
 if(!ready||(user&&q.isPending))return <div className="space-y-3" aria-busy="true"><div className="soft-card h-24 animate-pulse"/><div className="soft-card h-24 animate-pulse"/><span className="sr-only">Carregando...</span></div>;
 if(!user)return <div className="soft-card"><p className="mb-4">Entre na sua conta para ver seu enxoval.</p><Button asChild><Link to="/auth">Entrar</Link></Button></div>;
 if(q.error||!q.data)return <div className="soft-card"><p className="mb-4">Não foi possível carregar seu enxoval.</p><Button onClick={()=>q.refetch()}>Tentar novamente</Button></div>;
 const w=q.data;
 if(w.locked){
  if(w.motivoBloqueio==='expirado'&&w.acessoExpiraEm)return <Bloqueio titulo="Seu acesso anual terminou" texto={<>Seu acesso foi até {dataBR(w.acessoExpiraEm)}. Para continuar usando o app, renove o acesso. Dúvidas: {EMAIL_SUPORTE}.</>} acao={<Button asChild><a href={LINK_RENOVACAO}>Renovar acesso</a></Button>}/>;
  if(w.motivoBloqueio==='reembolsado'||w.motivoBloqueio==='bloqueado')return <Bloqueio titulo="Seu acesso foi encerrado" texto={<>{w.motivoBloqueio==='reembolsado'?'O reembolso desta compra foi processado e o acesso ao app terminou.':'O acesso desta conta está suspenso.'} Se achar que é um engano, fale com a gente em {EMAIL_SUPORTE}.</>} acao={<Button variant="outline" onClick={sair}>Entrar com outro e-mail</Button>}/>;
  return <Bloqueio titulo="Não encontramos uma compra com este e-mail" texto={<>Se você já comprou, confira se entrou com o mesmo e-mail da compra ou fale com a gente em {EMAIL_SUPORTE}.</>} acao={<Button onClick={sair}>Entrar com outro e-mail</Button>}/>;
 }
 if(needsProfile&&!w.profile.consent_at)return <div className="soft-card"><p className="mb-4">Conclua seu perfil para personalizar o enxoval.</p><Button asChild><Link to="/perfil">Completar perfil</Link></Button></div>;
 return <><AvisoRenovacao expiraEm={w.acessoExpiraEm}/>{children(w)}</>;
}
