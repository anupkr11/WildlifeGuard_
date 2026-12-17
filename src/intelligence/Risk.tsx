import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import { api } from "./api";

const palette = {"High":"#b73524","Elevated":"#b56a00","Lower":"#13765c","Limited data":"#64748b"};
type Metrics={records:number;trainWeeks:number;testWeeks:number;mae:number;baseline:number};
type Cell = {model?:{useModel:boolean;mae:number;baseline:number;weather:{temperature:number;rain:number}};lat:number;lng:number;total:number;recent:number;estimate:number|null;level:keyof typeof palette};
const sample:Cell[] = [
  {lat:29,lng:79,total:15,recent:9,estimate:1.5,level:"High"},
  {lat:26,lng:92,total:10,recent:4,estimate:0.875,level:"Elevated"},
  {lat:22,lng:80,total:6,recent:1,estimate:0.4375,level:"Lower"},
  {lat:11,lng:76,total:4,recent:2,estimate:null,level:"Limited data"}
];
const bounds = (c:Cell)=>L.latLngBounds([c.lat,c.lng],[c.lat+1,c.lng+1]);
const name = (c:Cell)=> (c.lat+0.5)+"°, "+(c.lng+0.5)+"°";

export default function Risk(){
  const [metrics,setMetrics]=useState<Metrics>();
  useEffect(()=>{
    const controller=new AbortController();
    fetch(api+"/benchmark",{signal:controller.signal}).then(res=>res.json()).then(data=>{
      if(data.records&&data.baseline)setMetrics(data);
    }).catch(()=>{});
    return ()=>controller.abort();
  },[]);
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
          <span><strong>{name(c)}</strong><small className="block">{c.recent} in 4 weeks · {c.total} in 12</small>
          {c.model && <small className="block max-w-52 mt-2">
            {c.model.useModel?"Weather model":"Baseline retained"} · error {c.model.mae.toFixed(2)} vs {c.model.baseline.toFixed(2)}<br/>
            Prior weather · {c.model.weather.temperature.toFixed(1)} °C · {c.model.weather.rain.toFixed(1)} mm
          </small>}</span>
          <span className="text-right font-bold" style={{color:palette[c.level]}}>{c.estimate?.toFixed(2)??"—"}<small className="block">{c.level}</small></span>
        </button>)}</div>
      </div>
    </div>
    <details><summary>How are estimates calculated?</summary>
      <p>Each square spans 1° of latitude and longitude. We count verified conflicts, including resolved cases. With six or more reports across at least three active weeks, we average weekly counts over 12 weeks, giving the latest four weeks double weight. Below 0.5 is lower, 0.5 to under 1 is elevated, and 1 or more is high.</p>
      <p>For the five highest baseline areas with at least 20 active weeks and reports in the first eight weeks of a 52-week window, we compare a seasonal ridge model using past temperatures, rain and reports with the baseline over eight withheld weeks. The model replaces the baseline only when its mean absolute error is lower. If weather is unavailable, the baseline remains.</p>
      <p>This experimental baseline reflects reporting patterns and gaps. It cannot predict personal safety or animal presence.</p>
    </details>
    {metrics && <aside className="mt-6 rounded-xl bg-[#eff5ef] p-5">
      <h3 className="font-bold">Model benchmark · New York City</h3>
      <p>Separate historical test on {metrics.records.toLocaleString("en-US")} native animal response records. These figures measure citywide response volume and do not establish accuracy for local conflicts.</p>
      <div className="grid sm:grid-cols-3 gap-3 my-4">
        {[["Model error",metrics.mae.toFixed(2)],["4-week average error",metrics.baseline.toFixed(2)],["2025 test weeks",metrics.testWeeks]].map(([label,value])=>
          <div key={label} className="bg-white rounded-lg p-3"><small>{label}</small><strong className="block text-2xl">{value}</strong></div>)}
      </div>
      <p>Mean absolute error in reports per week · {metrics.trainWeeks} training weeks. Sources include <a className="desk-link" href="https://data.cityofnewyork.us/d/fuhs-xmg2">NYC Parks</a> and <a className="desk-link" href="https://open-meteo.com/">Open-Meteo</a>.</p>
    </aside>}
  </section>
}
