# Ringback: 3D source and tests

Source for the 3D images on https://digiclickai.whop.site/ringback/. The website itself is in `ringback/` on `main`.
Don't merge this branch into `main`: anything on `main` is published.

Needs Python with `bpy` 5.3.1 (Blender), Pillow, numpy and OpenCV. Paths in the scripts point at `/home/claude/r3` and `/home/claude/ring`; change them to your folders.

1. `python3 tex.py` draws the banknote and screen wallpapers.
2. `python3 objs.py phones tablets laptops watches consoles crack` renders the devices.
3. `python3 hero.py 0,1,2,...,15 1 30` renders the 16 phone frames (about 14 minutes on 2 CPU cores).
4. `python3 pack.py` saves them as the site's webp images.

Colors are set in `lib.py`, `objs.py`, `hero.py` and `tex.py`, and in `ringback/style.css` for the page.
`tests/` has the click-through test, screen-width check and portfolio screenshots. Serve `ringback/` on port 8123 first.
