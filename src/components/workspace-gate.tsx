import {useQuery} from '@tanstack/react-query';
import {Link} from '@tanstack/react-router';
import type {ReactNode} from 'react';
import {Button} from '@/components/ui/button';
import {useSession} from './session';
import {workspaceQuery} from '@/lib/workspace-query';
import type {Workspace} from '@/lib/workspace.functions';
export function WorkspaceGate({children}:{children:(w:Workspace)=>ReactNode}){
 const {user,ready}=useSession();
 const q=useQuery({...workspaceQuery,enabled:!!user});
 if(!ready||(user&&q.isPending))return <p className="subheading">Carregando...</p>;
 if(!user)return <div className="soft-card"><p className="mb-4">Entre na sua conta para ver seu enxoval.</p><Button asChild><Link to="/auth">Entrar</Link></Button></div>;
 if(q.error||!q.data)return <div className="soft-card"><p className="mb-4">Não foi possível carregar seu enxoval.</p><Button onClick={()=>q.refetch()}>Tentar novamente</Button></div>;
 if(!q.data.profile.consent_at)return <div className="soft-card"><p className="mb-4">Conclua seu perfil para personalizar o enxoval.</p><Button asChild><Link to="/perfil">Completar perfil</Link></Button></div>;
 return <>{children(q.data)}</>;
}
