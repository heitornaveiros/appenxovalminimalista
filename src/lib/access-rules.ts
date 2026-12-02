export function hasPrincipal(free:boolean,buyer:{status:string;produtos:string[]}|null){
 return free || (buyer?.status==='ativo' && buyer.produtos.includes('principal'));
}
