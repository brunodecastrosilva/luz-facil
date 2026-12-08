import sys, glob
from PIL import Image
pasta, por = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 4
arqs = sorted(glob.glob(pasta + '/[0-9]*.png'))
for i in range(0, len(arqs), por):
    ims = [Image.open(a) for a in arqs[i:i+por]]
    w = sum(im.width for im in ims) + 8 * (len(ims) - 1); h = max(im.height for im in ims)
    out = Image.new('RGB', (w, h), (90, 90, 90)); x = 0
    for im in ims: out.paste(im, (x, 0)); x += im.width + 8
    out.save(f'{pasta}/m{i//por+1}.png'); print(f'{pasta}/m{i//por+1}.png', [a.split('/')[-1] for a in arqs[i:i+por]])
