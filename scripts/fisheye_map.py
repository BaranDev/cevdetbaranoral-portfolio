"""Generate the CRT fisheye displacement map (public/crt-fisheye.png).

feDisplacementMap moves each output pixel to sample the source at
(x + scale*(R-0.5), y + scale*(G-0.5)). Here R/G encode a pull toward the
centre, -v * (1 - v^2) per axis (v in [-1, 1]): zero at the centre and at
the edges, strongest in between. The middle is magnified, the edges are
squeezed, and nothing is pushed off-screen: a gentle CRT barrel bulge.
"""
from PIL import Image
N = 64  # small on purpose: the browser smooths it when the filter stretches it
img = Image.new("RGB", (N, N))
px = img.load()
for j in range(N):
    for i in range(N):
        x = (i + 0.5) / N * 2 - 1
        y = (j + 0.5) / N * 2 - 1
        dx, dy = -x * (1 - x * x), -y * (1 - y * y)
        px[i, j] = (round(127.5 + 127.5 * dx), round(127.5 + 127.5 * dy), 128)
img.save("public/crt-fisheye.png", optimize=True)
print("ok")
