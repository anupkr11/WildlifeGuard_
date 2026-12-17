import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import { api } from "./api";

const palette = {"High":"#b73524","Elevated":"#b56a00","Lower":"#13765c","Limited data":"#64748b"};
type Cell = {lat:number;lng:number;total:number;recent:number;estimate:number|null;level:keyof typeof palette};
const sample:Cell[] = [
  {lat:29,lng:79,total:15,recent:9,estimate:1.5,level:"High"},
  {lat:26,lng:92,total:10,recent:4,estimate:0.875,level:"Elevated"},
  {lat:22,lng:80,total:6,recent:1,estimate:0.4375,level:"Lower"},
  {lat:11,lng:76,total:4,recent:2,estimate:null,level:"Limited data"}
];
const bounds = (c:Cell)=>L.latLngBounds([c.lat,c.lng],[c.lat+1,c.lng+1]);
const name = (c:Cell)=> (c.lat+0.5)+"°, "+(c.lng+0.5)+"°";

export default function Risk(){
  const [demo,setDemo] = useState(false);
  const [live,setLive] = useState<Cell[]>([]);
  const [status,setStatus] = useState("Loading verified reports…");
  const ref = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map|null>(null);
  const cells = demo?sample:live;
  useEffect(()=>{
    if(demo) return;
    const controller = new AbortController();
    async function refresh(){
      try{
        const res = await fetch(api+"/risk",{signal:controller.signal});
        if(!res.ok) throw Error();
        const data:Cell[] = await res.json();
        if(!Array.isArray(data)) throw Error();
        setLive(prev=>JSON.stringify(prev)===JSON.stringify(data)?prev:data);
        setStatus(data.length?"Verified reports · updates every minute":"No areas meet the privacy threshold yet.");
      }catch{if(!controller.signal.aborted){setLive([]);setStatus("Live data unavailable. Retry automatically in one minute.")}}
    }
    refresh();
    const timer = setInterval(refresh,60000);
    return ()=>{controller.abort();clearInterval(timer)};
  },[demo]);
  useEffect(()=>{
    const view = L.map(ref.current!,{scrollWheelZoom:false}).setView([22,80],4);
    map.current = view;
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:12,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(view);
    cells.forEach(c=>L.rectangle(bounds(c),{color:palette[c.level],fillOpacity:0.55,weight:3})
      .bindTooltip(name(c)+" · "+c.level+" · "+c.total+" reports").addTo(view));
    if(cells.length) view.fitBounds(L.latLngBounds(cells.flatMap(c=>[bounds(c).getSouthWest(),bounds(c).getNorthEast()])),{padding:[26,26],maxZoom:7});
    return ()=>{view.remove();map.current=null};
  },[cells]);
  return <section className="desk-card">
    <div className="flex flex-wrap justify-between items-center gap-3">
      <div><h2>Conflict outlook</h2><p role="status">{demo?"Demo · fictional reports and locations":status}</p></div>
      <button className="desk-link" onClick={()=>setDemo(!demo)}>{demo?"Return to live data":"Explore sample data"}</button>
    </div>
    <div className="grid lg:grid-cols-[1.6fr_1fr] gap-6 my-6">
      <div ref={ref} aria-label="Conflict reporting areas" className="h-80 lg:h-96 rounded-xl isolate bg-slate-100"/>
      <div><h3 className="font-bold">Expected reports · next 7 days</h3>
        <p>Human–wildlife conflict only. Select an area to zoom.</p>
        <div className="max-h-72 overflow-auto mt-3">
        {!cells.length && <p>Areas appear after three verified reports in 12 weeks. Try the demo to explore the map.</p>}
        {cells.map(c=><button key={name(c)} className="flex justify-between w-full text-left py-3 border-t border-slate-200 hover:bg-green-50" onClick={()=>map.current?.fitBounds(bounds(c))}>
          <span><strong>{name(c)}</strong><small className="block">{c.recent} in 4 weeks · {c.total} in 12</small></span>
          <span className="text-right font-bold" style={{color:palette[c.level]}}>{c.estimate?.toFixed(2)??"—"}<small className="block">{c.level}</small></span>
        </button>)}</div>
      </div>
    </div>
    <details><summary>How are estimates calculated?</summary>
      <p>Each square spans 1° of latitude and longitude. We count verified conflicts, including resolved cases. With six or more reports across at least three active weeks, we average weekly counts over 12 weeks, giving the latest four weeks double weight. Below 0.5 is lower, 0.5 to under 1 is elevated, and 1 or more is high.</p>
      <p>This experimental baseline reflects reporting patterns and gaps. It cannot predict personal safety or animal presence.</p>
    </details>
  </section>
}
