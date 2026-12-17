import "@tensorflow/tfjs-backend-cpu";
import "@tensorflow/tfjs-backend-webgl";
import { load } from "@tensorflow-models/coco-ssd";

let model: ReturnType<typeof load>;
export async function detect(canvas: HTMLCanvasElement) {
  model ??= load({base:"lite_mobilenet_v2"}).catch(error=>{model=undefined;throw error});
  const predictions = await (await model).detect(canvas,6,0.55);
  return predictions.map(p=>p.class+" "+Math.round(p.score*100)+"%");
}
