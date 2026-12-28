# 24x24 icon in whole 2x2 blocks, #F4F4F4 on clear: lines crossing at a vertex.
import os
from PIL import Image
ART = ["#.........#.", ".#.......#..", "..#.....#...", "...#...#....", "....#.#.....", ".....#######", ".....#######", "....#.#.....", "...#...#....", "..#.....#...", ".#.......#..", "#.........#."]
im = Image.new('RGBA', (24, 24), (0, 0, 0, 0))
for y, row in enumerate(ART):
    for x, ch in enumerate(row):
        if ch == '#':
            for d in range(4): im.putpixel((x * 2 + d % 2, y * 2 + d // 2), (244, 244, 244, 255))
im.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'icon-24.png'))
