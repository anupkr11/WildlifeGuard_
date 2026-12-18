"""Run from the frontend root with Python 3.11, numpy, rasterio, Pillow."""
import os
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", CPL_VSIL_CURL_CHUNK_SIZE="1048576",
                  GDAL_HTTP_MAX_RETRY="3", GDAL_HTTP_TIMEOUT="90")
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import numpy as np
import rasterio
from rasterio.windows import Window
from PIL import Image

ROOT = Path("public/forest")
ROOT.mkdir(parents=True, exist_ok=True)
URL = "https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/Hansen_GFC-2025-v1.13_{}_{}.tif"
SITES = {
    "meghalaya": ("30N_090E", 25.20, 92.37),
    "singrauli": ("30N_080E", 24.11, 82.63),
    "rondonia": ("10S_070W", -10.55, -62.64),
}
W,H = 640,384

def fetch(task):
    site, layer = task
    tile, lat, lon = SITES[site]
    path = ROOT / f"{site}-{layer}.npy"
    if path.exists():
        return
    with rasterio.open(URL.format(layer,tile)) as src:
        r,c = src.index(lon,lat)
        win = Window(c-W//2, r-H//2, W,H)
        assert src.crs.to_epsg()==4326 and src.res==(0.00025,0.00025)
        arr = src.read(window=win)
        assert arr.shape[1:] == (H,W)
        np.save(path,arr)
        if layer=="lossyear":
            (ROOT/f"{site}.json").write_text(json.dumps(list(src.window_bounds(win))))
        print(site,layer,arr.mean(),flush=True)

if __name__=="__main__":
    with ThreadPoolExecutor(max_workers=5) as pool:
        list(pool.map(fetch,[(s,l) for l in ("lossyear","treecover2000","first","last") for s in SITES]))

    for site in SITES:
        def read(layer):
            return np.load(ROOT / f"{site}-{layer}.npy")
        cover, loss = read("treecover2000"), read("lossyear")
        assert cover.max()<=100 and loss.max()<=25
        (ROOT / f"{site}.bin").write_bytes(cover.tobytes()+loss.tobytes())
        # Same linear stretch on both dates. False colour maps SWIR1, NIR and red to RGB.
        pair = np.stack([read(layer)[[2,1,0]] for layer in ("first","last")]).astype(float)
        lo,hi = np.percentile(pair,[1,99],axis=(0,2,3),keepdims=True)
        rgb = np.clip(12+220*(pair-lo)/np.maximum(hi-lo,1),0,255).astype("uint8")
        for year,img in zip((2000,2025),rgb):
            Image.fromarray(img.transpose(1,2,0)).save(ROOT/f"{site}-{year}.webp",quality=90)
