#!/usr/bin/env python3
"""图壳适配原型：按 template.json 把任意透明原画贴进空白镜面壳模板。

用法：
  python apply_template.py <template_dir> <art.png> <out.png> [--max-width 360] [--max-height 420] [--key-white]

- art.png 推荐使用透明底 PNG（如 眠眠兽-透明线稿.png）；如果图是白底，可加 --key-white 自动去白。
- 默认等比 contain 居中放入 safeArea，不拉伸、不改原画颜色。
- 这只是把原画放进空白模板的直接贴图验证；贴纸文字/装饰排版属于下一步的图壳适配预设。
"""
import argparse
import json
from pathlib import Path
from PIL import Image


def key_white(im: Image.Image, threshold: int = 244) -> Image.Image:
    """Turn near-white background into transparency while keeping anti-aliased edges."""
    im = im.convert('RGBA')
    pixels = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = pixels[x, y]
            if a == 0:
                continue
            lowest = min(r, g, b)
            if lowest >= threshold:
                pixels[x, y] = (r, g, b, 0)
            elif lowest >= threshold - 28:
                # soft edge
                pixels[x, y] = (r, g, b, int(255 * (threshold - lowest) / 28))
    return im


def compose(template_dir: Path, art_path: Path, out_path: Path,
            max_width: int | None = None, max_height: int | None = None,
            key_white_bg: bool = False) -> dict:
    meta = json.loads((template_dir / 'template.json').read_text(encoding='utf-8'))
    base = Image.open(template_dir / meta['files']['base']).convert('RGBA')
    art = Image.open(art_path).convert('RGBA')
    if key_white_bg:
        art = key_white(art)
    bbox = art.getchannel('A').getbbox()
    if bbox is None:
        raise ValueError('art has no visible pixels')
    art = art.crop(bbox)
    area = meta['safeArea']
    overlay = meta['overlay']
    max_w = min(max_width or overlay['defaultMaxWidth'], area['width'])
    max_h = min(max_height or overlay['defaultMaxHeight'], area['height'])
    scale = min(max_w / art.width, max_h / art.height)
    new_size = (max(1, round(art.width * scale)), max(1, round(art.height * scale)))
    art = art.resize(new_size, Image.LANCZOS)
    x = area['x'] + (area['width'] - art.width) // 2
    y = area['y'] + (area['height'] - art.height) // 2
    base.alpha_composite(art, (x, y))
    out_path.parent.mkdir(parents=True, exist_ok=True)
    base.convert('RGB').save(out_path, 'PNG', optimize=True)
    return {
        'out': str(out_path), 'artBox': {'x': x, 'y': y, 'width': art.width, 'height': art.height},
        'template': meta['id'], 'canvas': meta['canvas'],
    }


def main():
    ap = argparse.ArgumentParser(description='把用户原画直接贴进空白镜面壳模板')
    ap.add_argument('template_dir')
    ap.add_argument('art')
    ap.add_argument('out')
    ap.add_argument('--max-width', type=int, default=None)
    ap.add_argument('--max-height', type=int, default=None)
    ap.add_argument('--key-white', action='store_true', help='把白色背景抠成透明（适合白底手稿）')
    args = ap.parse_args()
    result = compose(Path(args.template_dir), Path(args.art), Path(args.out),
                     args.max_width, args.max_height, args.key_white)
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
