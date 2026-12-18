import { useEffect, useMemo, useRef, useState } from "react";
import { Download, MoveHorizontal } from "lucide-react";
import { analyze, summarize, sites, WIDTH, HEIGHT, type Site } from "./forest";
import "./forest.css";

const years=Array.from({length:25},(_,i)=>2001+i);
const ha=(n:number)=>n.toLocaleString("en-US",{maximumFractionDigits:1})+" ha";
type Raster={bytes:Uint8Array;bounds:number[]};

export default function ForestWatch(){
  const [site,setSite]=useState<Site>("meghalaya");
  return <section className="desk-card forest">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><div className="text-xs tracking-widest font-bold text-emerald-700">LANDSAT / 2000–2025</div>
      <h2>Forest change</h2></div>
      <label>Study area<select value={site} onChange={e=>setSite(e.target.value as Site)}>
        {Object.entries(sites).map(([id,name])=><option value={id} key={id}>{name}</option>)}
      </select></label>
    </div>
    <Study key={site} site={site}/>
    <p className="border-t border-slate-200 pt-4">Source · <a className="desk-link" href="https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/download.html">Hansen et al. / UMD GLAD, Global Forest Change v1.13</a> · <a className="desk-link" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Cropped Landsat composites, false colour, loss overlay and area calculations by WildlifeGuard.</p>
  </section>
}

function Study({site}:{site:Site}){
  const [data,setData]=useState<Raster>();
  const [error,setError]=useState(false);
  const [retry,setRetry]=useState(0);
  const [split,setSplit]=useState(47);
  const [overlay,setOverlay]=useState(false);
  const [from,setFrom]=useState(2001);
  const [to,setTo]=useState(2025);
  const [cover,setCover]=useState(30);
  const [threshold,setThreshold]=useState(10);
  const canvas=useRef<HTMLCanvasElement>(null);
  const base="/forest/"+site;
  useEffect(()=>{
    const controller=new AbortController();
    async function load(){
      setError(false);
      const [mask,meta]=await Promise.all([".bin",".json"].map(ext=>fetch(base+ext,{signal:controller.signal})));
      if(!mask.ok||!meta.ok)throw Error();
      const bytes=new Uint8Array(await mask.arrayBuffer());
      const bounds=await meta.json();
      if(bytes.length!==WIDTH*HEIGHT*2||bounds.length!==4||!bounds.every(Number.isFinite))throw Error();
      if(!controller.signal.aborted)setData({bytes,bounds});
    }
    load().catch(()=>{if(!controller.signal.aborted)setError(true)});
    return ()=>controller.abort();
  },[base,retry]);
  const result=useMemo(()=>data?analyze(data.bytes,data.bounds[3],cover):undefined,[data,cover]);
  useEffect(()=>{
    if(!overlay||!result||!canvas.current)return;
    const ctx=canvas.current.getContext("2d");
    if(!ctx)return;
    const frame=ctx.createImageData(WIDTH,HEIGHT);
    result.mask.forEach((code,i)=>{
      if(code>=from-2000&&code<=to-2000)frame.data.set([255,117,22,213],4*i);
    });
    ctx.putImageData(frame,0,0);
  },[result,overlay,from,to]);
  if(error)return <p role="alert">Study data unavailable. <button className="desk-link" onClick={()=>setRetry(v=>v+1)}>Try again</button></p>;
  if(!data||!result)return <p role="status">Reading satellite data…</p>;
  const {annual,baseline}=result;
  const {loss,percent,peakYear,peak}=summarize(annual,baseline,from,to);
  const alerted=percent!==null&&percent>=threshold;
  const csv=["site,west,south,east,north,min_canopy_pct,year,baseline_ha,loss_ha,source",
    ...years.filter(y=>y>=from&&y<=to).map(y=>[site,...data.bounds,cover,y,baseline.toFixed(3),annual[y-2001].toFixed(3),"Hansen_GFC_v1.13"].join(","))].join("\n");
  return <>
    <p>One study window in {sites[site]}. Figures cover only the rectangle shown.</p>
    <div className="grid lg:grid-cols-[1.75fr_1fr] gap-6 my-5">
      <div className="min-w-0">
        <div className="forest-frame">
          <img src={base+"-2025.webp"} alt="Landsat composite around 2025"/>
          <img src={base+"-2000.webp"} alt="Landsat composite around 2000" style={{clipPath:"inset(0 "+(100-split)+"% 0 0)"}}/>
          {overlay&&<canvas ref={canvas} width={WIDTH} height={HEIGHT} aria-hidden="true"/>}
          <span className="left-3">≈ 2000</span><span className="right-3">≈ 2025</span>
          <div className="forest-line" style={{left:split+"%"}}><MoveHorizontal size={34}/></div>
          <input aria-label="Compare satellite images" type="range" min="0" max="100" value={split} onChange={e=>setSplit(+e.target.value)}/>
        </div>
        <div className="flex flex-wrap justify-between gap-2 mt-3">
          <small>Drag the divider · false colour</small>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={overlay} onChange={e=>setOverlay(e.target.checked)}/>Show loss in orange</label>
        </div>
        <p>Green generally indicates vegetation. The orange overlay marks loss during {from}–{to} on both images. The two image dates stay fixed.</p>
      </div>
      <div className="bg-[#103e32] text-white rounded-2xl p-5 flex flex-col justify-center gap-4">
        <div><div className="text-sm">Tree-cover loss · {from}–{to}</div>
        <strong className="text-4xl font-semibold text-lime-200">{percent===null?"—":percent.toFixed(2)+"%"}</strong></div>
        <dl className="space-y-3 text-sm">{[["Baseline in 2000",ha(baseline)],["Gross loss",ha(loss)],["Peak loss",peakYear?peakYear+" · "+ha(peak):"—"]].map(([k,v])=><div key={k} className="flex flex-wrap justify-between gap-1 border-t border-white/20 pt-2"><dt>{k}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
        <div role="status" className={"rounded-lg p-3 text-sm "+(alerted?"bg-amber-100 text-amber-950":"bg-white/10")}>
          {percent===null?"No qualifying baseline pixels.":alerted?"Review suggested · loss reached the "+threshold+"% threshold.":"Below the "+threshold+"% review threshold."}
        </div>
      </div>
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
      <label>From<select value={from} onChange={e=>setFrom(+e.target.value)}>{years.filter(y=>y<=to).map(y=><option key={y}>{y}</option>)}</select></label>
      <label>Through<select value={to} onChange={e=>setTo(+e.target.value)}>{years.filter(y=>y>=from).map(y=><option key={y}>{y}</option>)}</select></label>
      <label>Min. canopy<select value={cover} onChange={e=>setCover(+e.target.value)}>{[10,30,60].map(v=><option key={v} value={v}>{v}%</option>)}</select></label>
      <label>Review at<select value={threshold} onChange={e=>setThreshold(+e.target.value)}>{[5,10,20,30,50].map(v=><option key={v} value={v}>{v}% loss</option>)}</select></label>
    </div>
    <div className="mt-7 flex flex-wrap justify-between items-center gap-2"><h3 className="font-bold">Annual loss in hectares</h3>
      <a className="desk-link inline-flex gap-2 items-center" download={site+"-"+from+"-"+to+".csv"} href={"data:text/csv;charset=utf-8,"+encodeURIComponent(csv)}><Download size={15}/>Export CSV</a></div>
    <div className="flex gap-1 h-24 mt-4 border-b border-slate-300 items-end">
      {annual.map((value,i)=><div key={i} title={years[i]+" · "+ha(value)} className={"flex-1 rounded-t-sm "+(years[i]<from||years[i]>to?"bg-slate-200":years[i]===peakYear?"bg-orange-500":"bg-emerald-700")} style={{height:100*value/(Math.max(...annual)||1)+"%"}}/>)}
    </div>
    <div className="flex justify-between text-xs mt-1"><span>2001</span><span>2013</span><span>2025</span></div>
    <details className="my-5"><summary>Method, boundary and annual values</summary>
      <p>West, south, east, north in degrees · {data.bounds.join(", ")}. Each 0.00025° pixel is weighted by latitude. Baseline includes pixels with at least {cover}% canopy in 2000. Percentage divides selected gross loss by that fixed baseline. Regrowth is excluded.</p>
      <p>The threshold is a screening preference. Fire, storms or harvesting can also cause tree-cover loss. Confirm the cause before attributing it to permanent deforestation.</p>
      <table className="w-full text-sm"><thead><tr><th className="text-left">Year</th><th className="text-right">Loss</th></tr></thead><tbody>
      {annual.map((a,i)=><tr key={i}><td>{years[i]}</td><td className="text-right">{ha(a)}</td></tr>)}</tbody></table>
    </details>
    <p>Tree-cover loss can include temporary disturbance. This screen cannot establish permanent deforestation or illegal activity.</p>
  </>
}
