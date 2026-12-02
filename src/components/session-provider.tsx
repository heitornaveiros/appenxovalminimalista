import {useEffect,useState,type ReactNode} from 'react';
import type {User} from '@supabase/supabase-js';
import {supabase} from '@/integrations/supabase/client';
import {useQueryClient} from '@tanstack/react-query';
import {SessionContext} from './session';
export function SessionProvider({children}:{children:ReactNode}){
 const qc=useQueryClient();
 const [state,setState]=useState<{user:User|null;ready:boolean}>({user:null,ready:false});
 useEffect(()=>{const {data}=supabase.auth.onAuthStateChange((e,s)=>{if(e==='SIGNED_OUT'){qc.clear();}if(e==='SIGNED_IN'||e==='USER_UPDATED'){qc.invalidateQueries();}setState({user:s?.user??null,ready:true});});supabase.auth.getSession().then(({data:d})=>setState({user:d.session?.user??null,ready:true}));return ()=>data.subscription.unsubscribe();},[qc]);
 return <SessionContext.Provider value={state}>{children}</SessionContext.Provider>;
}
