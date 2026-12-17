import { useEffect, useState } from "react";
import { api } from "./api";
type Item = {_id:string; category:string; notes:string; observedAt:string; location:{coordinates:number[]}; flags:string[];audit:{actor:string;status:string;at:string}[];labels:string[];photo?:string;duplicateOf?:string};
export default function Review(){
  const [role,setRole]=useState("");
  const [notice,setNotice]=useState("");
  const [token,setToken] = useState("");
  const [status,setStatus] = useState("Pending");
  const [page,setPage] = useState(0);
  const [version,setVersion] = useState(0);
  const [items,setItems] = useState<Item[]>([]);
  const [more,setMore] = useState(false);
  const [msg,setMsg] = useState("");
  async function login(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    const credentials=Object.fromEntries(new FormData(e.currentTarget));
    setMsg("Signing in…");
    try{
      const res=await fetch(api+"/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(credentials)});
      if(!res.ok){setMsg(res.status===429?"Too many attempts. Wait a minute.":"Invalid credentials or access disabled.");return}
      const data=await res.json();
      setRole(data.role);setToken(data.token);setNotice("");setItems([]);
    }catch{setMsg("Cannot reach the server.")}
  }
  useEffect(()=>{
    if(!token)return;
    const controller=new AbortController();
    const headers={Authorization:"Bearer "+token};
    let retry:ReturnType<typeof setTimeout>;
    async function listen(){
      try{
        const res=await fetch(api+"/review/events",{headers,signal:controller.signal});
        if(res.status===401){setToken("");setMsg("Session expired.");return}
        if(!res.ok||!res.body)throw Error();
        const reader=res.body.pipeThrough(new TextDecoderStream()).getReader();
        let buffer="";
        while(true){
          const {value,done}=await reader.read();
          if(done)break;
          buffer+=value;
          const frames=buffer.split("\n\n");
          buffer=frames.pop()!;
          if(frames.includes("data: refresh"))setNotice("Queue updated · "+new Date().toLocaleTimeString());
        }
      }catch{if(!controller.signal.aborted)setNotice("Live connection interrupted. Checking every 30 seconds.")}
      if(!controller.signal.aborted)retry=setTimeout(listen,2000);
    }
    listen();
    return ()=>{controller.abort();clearTimeout(retry);void fetch(api+"/review/session",{method:"DELETE",headers,keepalive:true}).catch(()=>{})};
  },[token]);
  useEffect(()=>{
    if(!token) return;
    const controller = new AbortController();
    async function refresh(){
      try {
        const res = await fetch(api+"/review?status="+status+"&page="+page,{headers:{Authorization:"Bearer "+token},signal:controller.signal});
        if(res.status===401){setToken("");setMsg("Session expired. Sign in again.");return}
        if(!res.ok) throw Error();
        const data = await res.json();
        if(controller.signal.aborted) return;
        setItems(data.items);setMore(data.more);setMsg(data.items.length?"":"No reports on this page.");
      }catch{if(!controller.signal.aborted)setMsg("Queue unavailable. Check the connection.")}
    }
    setItems([]);setMore(false);setMsg("Loading…");refresh();
    const timer = setInterval(refresh,30000);
    return ()=>{controller.abort();clearInterval(timer)};
  },[token,page,status,version]);
  async function update(id:string,next:string){
    try{
      const res=await fetch(api+"/review/"+id,{method:"PATCH",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({status:next})});
      if(!res.ok)throw Error();
      setVersion(v=>v+1);
    }catch{setMsg("Update failed. Refresh the queue and try again.")}
  }
  if(!token)return <form className="desk-card" onSubmit={login}>
    <h2>Reviewer access</h2><label>Username<input name="name" required autoComplete="username"/></label><label>Password<input type="password" required name="password" autoComplete="current-password"/></label>
    <button className="desk-action mt-4">Open queue</button><p role="status">{msg}</p></form>;
  return <section className="desk-card"><div className="flex flex-wrap items-center justify-between gap-3">
    <h2>Private queue · {role}</h2><select aria-label="Status" value={status} onChange={e=>{setPage(0);setStatus(e.target.value)}}>
      {["Pending","Verified","Resolved","Rejected"].map(s=><option key={s}>{s}</option>)}</select>
    <button className="desk-link" onClick={()=>{setItems([]);setToken("");setMsg("");setPage(0)}}>Sign out</button></div>
    {notice && <div role="status" className="bg-lime-100 p-3 rounded-lg">{notice} <button className="desk-link" onClick={()=>{setNotice("");setVersion(v=>v+1)}}>Refresh now</button></div>}
    <p role="status">{msg||"Refreshes every 30 seconds · Review evidence before verifying."}</p>
    {items.map(x=><article key={x._id} className="border-t border-slate-200 py-5 mt-4">
      <h3 className="font-bold">{x.category} · {new Date(x.observedAt).toLocaleString()}</h3>
      <small>#{x._id} · Lat, lon {x.location.coordinates.slice().reverse().join(", ")}</small>
      <p className="break-words">{x.notes}</p>
      {x.photo && <img src={x.photo} alt="Submitted evidence" className="max-h-80 rounded-lg my-3"/>}
      {x.flags?.map(flag=><p className="bg-amber-50 p-2" key={flag}>Check context · {flag}</p>)}
      {x.audit?.map(a=><p key={a.at}>{a.status} by {a.actor} · {new Date(a.at).toLocaleString()}</p>)}
      {!!x.labels.length && <p>Unverified device hints · {x.labels.join(", ")}</p>}
      {x.duplicateOf && <strong>Possible duplicate of #{x.duplicateOf}. Verify only if independent.</strong>}
      <div className="flex gap-4 mt-3">{status==="Pending" ? <><button className="desk-action" onClick={()=>update(x._id,"Verified")}>Verify</button><button className="desk-link" onClick={()=>update(x._id,"Rejected")}>Reject</button></> : status==="Verified" && role==="admin" && <button className="desk-action" onClick={()=>update(x._id,"Resolved")}>Resolve</button>}</div>
    </article>)}
    <div className="flex justify-between"><button disabled={!page} onClick={()=>setPage(page-1)}>Previous</button><span>Page {page+1}</span><button disabled={!more} onClick={()=>setPage(page+1)}>Next</button></div>
  </section>
}
