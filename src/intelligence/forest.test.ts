import { describe,it,expect } from "vitest";
import { analyze,summarize } from "./forest";
describe("forest change",()=>{
  it("excludes thin cover, includes unchanged baseline and handles both end years",()=>{
    const {baseline,annual,mask}=analyze(new Uint8Array([29,30,80,95, 1,1,0,25]),0,30,4,1);
    expect([...mask]).toEqual([0,1,0,25]);
    expect(baseline).toBeCloseTo(0.231,3);
    expect(summarize(annual,baseline,2001,2025).percent).toBeCloseTo(200/3);
    expect(summarize(annual,baseline,2025,2025).peakYear).toBe(2025);
    expect(summarize(annual,baseline,2002,2024).peakYear).toBeNull();
  });
  it("weights by latitude and guards against missing data",()=>{
    const data = new Uint8Array([90,1]);
    expect(analyze(data,60,30,1,1).baseline).toBeLessThan(analyze(data,0,30,1,1).baseline);
    expect(summarize(Array(25).fill(0),0,2001,2025).percent).toBeNull();
    expect(()=>analyze(data,0,30)).toThrow();
    expect(()=>analyze(new Uint8Array([90,26]),0,30,1,1)).toThrow();
  });
});
