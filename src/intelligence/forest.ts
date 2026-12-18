export const sites = {
  meghalaya: "Meghalaya · India",
  singrauli: "Singrauli · India",
  rondonia: "Rondônia · Brazil",
};
export type Site = keyof typeof sites;
export const WIDTH = 640, HEIGHT = 384;

export function analyze(bytes: Uint8Array, north: number, canopy: number, width=WIDTH, height=HEIGHT) {
  const pixels = width*height;
  if (bytes.length !== pixels*2 || !Number.isFinite(north)) throw Error("Invalid raster");
  const annual = Array<number>(25).fill(0);
  let baseline = 0;
  const mask = new Uint8Array(pixels);
  const step = 0.00025 * Math.PI/180;
  for (let row=0;row<height;row++) {
    // WGS84 ellipsoid surface element at the latitude of the pixel centre, in hectares.
    const lat = north*Math.PI/180 - (row + 0.5)*step;
    const e2 = 0.00669437999014;
    const area = (6378137*step)**2*(1-e2)*Math.cos(lat)/(1-e2*Math.sin(lat)**2)**2/10000;
    for (let i=row*width;i<(row+1)*width;i++) {
      const cover=bytes[i], year=bytes[i+pixels];
      if (cover>100 || year>25) throw Error("Invalid pixel");
      if (cover<canopy) continue;
      baseline+=area;
      if (year) {
        annual[year-1]+=area;
        mask[i]=year;
      }
    }
  }
  return {baseline,annual,mask};
}

export function summarize(annual:number[],baseline:number,from:number,to:number) {
  const interval = annual.slice(from-2001,to-2000);
  const loss=interval.reduce((sum,a)=>sum+a,0);
  const peak = Math.max(...interval);
  return {loss, percent:baseline ? 100*loss/baseline : null,
    peakYear:peak>0 ? from+interval.indexOf(peak) : null, peak};
}
