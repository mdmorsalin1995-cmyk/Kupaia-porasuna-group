// Same DB name/schema as the V2 single-file app, so a same-origin upgrade keeps data.
export interface FocusSegment { start:number; end:number }
export interface Session{id:string;start:number;end:number;focusMs:number;subject:string;type:string;source:'timer'|'manual';notes:string;segments?:FocusSegment[]}
const DB=new Promise<IDBDatabase>((res,rej)=>{const r=indexedDB.open('focusmatepro',1);
r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');if(!d.objectStoreNames.contains('s'))d.createObjectStore('s',{keyPath:'id'})};
r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
async function tx<T>(st:string,m:IDBTransactionMode,f:(s:IDBObjectStore)=>IDBRequest|void):Promise<T>{const d=await DB;
return new Promise((res,rej)=>{const t=d.transaction(st,m);const q=f(t.objectStore(st));t.oncomplete=()=>res((q?q.result:undefined) as T);t.onerror=()=>rej(t.error)})}
export const kvGet=<T,>(k:string)=>tx<T|undefined>('kv','readonly',s=>s.get(k));
export const kvSet=(k:string,v:unknown)=>tx('kv','readwrite',s=>s.put(v,k));
export const allSessions=()=>tx<Session[]>('s','readonly',s=>s.getAll());
export const putSession=(x:Session)=>tx('s','readwrite',s=>s.put(x));
export const delSession=(id:string)=>tx('s','readwrite',s=>s.delete(id));
export const clearSessions=()=>tx('s','readwrite',s=>s.clear())
