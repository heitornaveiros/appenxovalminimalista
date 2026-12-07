import {useQuery} from '@tanstack/react-query';
import {Link} from '@tanstack/react-router';
import type {ReactNode} from 'react';
import {Button} from '@/components/ui/button';
import {useSession} from './session';
import {supabase} from '@/integrations/supabase/client';
import {EMAIL_SUPORTE,LINK_RENOVACAO} from '@/config';
import {workspaceQuery} from '@/lib/workspace-query';
import type {Workspace} from '@/lib/workspace.functions';
export function WorkspaceGate({children,needsProfile=true}:{children:(w:Workspace)=>ReactNode;needsProfile?:boolean}){
 const {user,ready}=useSession();
 const q=useQuery({...workspaceQuery,enabled:!!user});
 if(!ready||(user&&q.isPending))return <div className="space-y-3" aria-busy="true"><div className="soft-card h-24 animate-pulse"/><div className="soft-card h-24 animate-pulse"/><span className="sr-only">Carregando...</span></div>;
 if(!user)return <div className="soft-card"><p className="mb-4">Entre na sua conta para ver seu enxoval.</p><Button asChild><Link to="/auth">Entrar</Link></Button></div>;
 if(q.error||!q.data)return <div className="soft-card"><p className="mb-4">Não foi possível carregar seu enxoval.</p><Button onClick={()=>q.refetch()}>Tentar novamente</Button></div>;
 if(q.data.locked&&q.data.motivoBloqueio==='expirado'&&q.data.acessoExpiraEm)return <div className="soft-card max-w-lg" role="alert"><h2 className="section-title mb-2">Seu acesso anual terminou</h2><p className="subheading mb-4">Seu acesso foi até {new Date(q.data.acessoExpiraEm).toLocaleDateString('pt-BR')}. Para continuar usando o app, renove o acesso. Dúvidas: {EMAIL_SUPORTE}.</p><Button asChild><a href={LINK_RENOVACAO}>Renovar acesso</a></Button></div>;
 if(q.data.locked)return <div className="soft-card max-w-lg" role="alert"><h2 className="section-title mb-2">Não encontramos uma compra com este e-mail</h2><p className="subheading mb-4">Se você já comprou, confira se entrou com o mesmo e-mail da compra ou fale com a gente em {EMAIL_SUPORTE}.</p><Button onClick={async()=>{await supabase.auth.signOut();window.location.assign('/auth');}}>Entrar com outro e-mail</Button></div>;
 if(needsProfile&&!q.data.profile.consent_at)return <div className="soft-card"><p className="mb-4">Conclua seu perfil para personalizar o enxoval.</p><Button asChild><Link to="/perfil">Completar perfil</Link></Button></div>;
 return <>{children(q.data)}</>;
}
