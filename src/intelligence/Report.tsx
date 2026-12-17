import { useState, type FormEvent } from "react";
import { api, categories } from "./api";

async function resize(file:File) {
  if(file.size>10*1024*1024 || !["image/jpeg","image/png","image/webp"].includes(file.type)) throw Error();
  const source = await createImageBitmap(file);
  const scale = Math.min(1,1280/Math.max(source.width,source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1,Math.round(source.width*scale));
  canvas.height = Math.max(1,Math.round(source.height*scale));
  canvas.getContext("2d")!.drawImage(source,0,0,canvas.width,canvas.height);
  source.close();
  return canvas;
}

export default function Report() {
  const [image,setImage] = useState<HTMLCanvasElement>();
  const [photo,setPhoto] = useState<string>();
  const [labels,setLabels] = useState<string[]>([]);
  const [message,setMessage] = useState("");
  const [hint,setHint] = useState("");
  const [busy,setBusy] = useState(false);
  const [coords,setCoords] = useState(["",""]);

  async function choose(file?:File) {
    setImage(undefined); setPhoto(undefined); setHint(""); setLabels([]); setMessage("");
    if(!file) return;
    setBusy(true);
    try {
      const canvas = await resize(file);
      setImage(canvas); setPhoto(canvas.toDataURL("image/jpeg",0.78));
    } catch {setHint("Choose a JPEG, PNG or WebP up to 10 MB. No photo attached.")}
    finally {setBusy(false)}
  }
  async function analyze(){
    if(!image) return;
    setBusy(true); setHint("Loading the detector and checking this image locally…");
    try {
      const result = await (await import("./vision")).detect(image);
      setLabels(result);
      setHint(result.length ? "Possible objects · "+result.join(", ") : "No confident matches. You can still report this incident.");
    } catch {setHint("Detector unavailable. You can submit without object hints.")}
    finally {setBusy(false)}
  }
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form = e.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setBusy(true); setMessage("Submitting…");
    try {
      const res = await fetch(api,{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...fields,observedAt:new Date(String(fields.observedAt)).toISOString(),
          lat:Number(coords[0]),lng:Number(coords[1]),photo,labels})});
      if(!res.ok) {setMessage(res.status===429?"Please wait a minute before retrying.":(await res.json()).error || "Submission failed.");return}
      form.reset(); setCoords(["",""]); await choose();
      setMessage("Received for private review. Repeated photos are counted only once.");
    } catch {setMessage("Could not confirm submission. Check your connection and try again.")}
    finally {setBusy(false)}
  }
  return <form onSubmit={submit} className="desk-card">
    <h2>Report an incident</h2>
    <p>For urgent help, contact local authorities. This queue is not monitored for emergencies. Avoid faces and personal details.</p>
    <fieldset disabled={busy} className="grid sm:grid-cols-2 gap-5 mt-6">
      <label>Incident type<select name="category">{categories.map(c=><option key={c}>{c}</option>)}</select></label>
      <label>Observed at · local time<input required type="datetime-local" name="observedAt"/></label>
      {["Latitude","Longitude"].map((name,i)=><label key={name}>{name}<input type="number" step="any" required min={i?-179.999999:-89.999999} max={i?179.999999:89.999999} placeholder={i?"e.g. 79.15":"e.g. 29.52"} value={coords[i]} onChange={e=>setCoords(i?[coords[0],e.target.value]:[e.target.value,coords[1]])}/></label>)}
      <button type="button" className="desk-link text-left" onClick={()=>{
        if(!navigator.geolocation){setMessage("Enter coordinates manually.");return}
        setBusy(true);setMessage("Finding location…");
        navigator.geolocation.getCurrentPosition(p=>{setCoords([p.coords.latitude.toFixed(6),p.coords.longitude.toFixed(6)]);setBusy(false);setMessage("")},
          ()=>{setMessage("Location unavailable. Enter coordinates manually.");setBusy(false)},{timeout:8000});
      }}>Use my current location</button>
      <p>Exact coordinates stay in the reviewer queue.</p>
      <label className="sm:col-span-2">What did you observe?<textarea name="notes" required minLength={8} maxLength={1200} rows={3}/></label>
      <label className="sm:col-span-2">Photo · optional<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>choose(e.target.files?.[0])}/></label>
      {photo && <><img className="rounded-xl max-h-44" src={photo} alt="Report preview"/><div><button type="button" className="desk-link" onClick={analyze}>Detect objects on device</button><p>Downloads a model on first use. Hints can be wrong. The photo is uploaded only on submission.</p></div></>}
      {hint && <p role="status" className="sm:col-span-2">{hint}</p>}
      <button className="desk-action">Submit for review</button>
    </fieldset>
    <div role="status" className="mt-3 font-semibold">{message}</div>
  </form>
}
