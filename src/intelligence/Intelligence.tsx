import ForestWatch from './ForestWatch';
import { useState } from "react";
import { Map, Trees, ShieldCheck, NotebookPen } from "lucide-react";
import Report from "./Report";
import Risk from "./Risk";
import Review from "./Review";
import "./desk.css";

const tabs = [["Outlook",Map],["Forest change",Trees],["Report",NotebookPen],["Review",ShieldCheck]] as const;
export default function Intelligence(){
  const [tab,setTab] = useState(location.hash==="#forest"?"Forest change":"Outlook");
  return <main className="desk bg-[#f2f5ef] text-[#143c32] pb-20 min-h-screen">
    <div className="bg-[#103e32] text-white"><div className="max-w-6xl mx-auto px-5 pt-12 pb-20">
      <span className="uppercase text-xs tracking-[.24em] text-lime-200 font-bold">Wildlife intelligence</span>
      <h1 className="text-4xl md:text-6xl font-bold tracking-tight mt-3">Field Desk</h1>
      <p className="text-green-100 mt-4">Track conflict patterns, submit observations and review field evidence.</p>
      <nav className="flex flex-wrap gap-2 mt-7">{tabs.map(([title,Icon])=><button key={title} aria-pressed={tab===title}
        className="inline-flex items-center gap-2 rounded-full py-2 px-3 sm:px-5 font-semibold text-sm border border-white/30 aria-pressed:bg-lime-200 aria-pressed:text-green-950"
        onClick={()=>setTab(title)}><Icon size={16}/>{title}</button>)}</nav>
    </div></div>
    <div className="max-w-6xl mx-auto px-4 -mt-12">
      {tab==="Forest change"?<ForestWatch/>:tab==="Outlook"?<Risk/>:tab==="Review"?<Review/>:<Report/>}
    </div>
  </main>
}

