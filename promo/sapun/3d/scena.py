# Scena za karusel o sapunu: rolna, papir koji se odmotava preko svih slajdova i predmeti na njemu.
# Pozadina je providna (ostaje samo sjena), pa boju daje dizajn.html.
# Pokretanje: python scena.py <broj slajda 2-10> <razmjera> <uzorci> <izlazni folder>
import bpy, math, sys, os
from math import sin, cos, pi, radians

SL, SCALE, UZ, OUT = int(sys.argv[1]), float(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
S = 10.8                 # širina jednog slajda (1 jedinica = 100 px)
NAGIB = radians(30)      # koliko kamera gleda odozgo
KRAJ = 8 * S + 4.3       # gdje je papir otkinut (slajd 10)
SIR = 3.7                # širina papira

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def lin(h):
    c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    return [(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c] + [1]

def mat(ime, boja, rough=.5, **k):
    m = bpy.data.materials.new(ime); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(boja); b.inputs['Roughness'].default_value = rough
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    return m

def bump(m, tip, scale, jacina, dist=.02, koord='Object', **k):
    n, l = m.node_tree.nodes, m.node_tree.links
    t = n.new(tip); c = n.new('ShaderNodeTexCoord'); bu = n.new('ShaderNodeBump')
    t.inputs['Scale'].default_value = scale
    for a, v in k.items():
        if hasattr(t, a): setattr(t, a, v)
        else: t.inputs[a].default_value = v
    bu.inputs['Strength'].default_value = jacina; bu.inputs['Distance'].default_value = dist
    l.new(c.outputs[koord], t.inputs['Vector'])
    l.new(t.outputs['Height'] if 'Height' in t.outputs else (t.outputs['Distance'] if 'Distance' in t.outputs else t.outputs[0]), bu.inputs['Height'])
    l.new(bu.outputs['Normal'], n['Principled BSDF'].inputs['Normal'])
    return m

def mreza(ime, v, f, m, glatko=True):
    me = bpy.data.meshes.new(ime); me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new(ime, me); sc.collection.objects.link(o)
    if m: me.materials.append(m)
    if glatko: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o

def kutija(ime, vel, poz, m, zaobl=.05, rot=(0, 0, 0), rod=None):
    x, y, z = [a / 2 for a in vel]
    v = [(i, j, k) for i in (-x, x) for j in (-y, y) for k in (-z, z)]
    o = mreza(ime, v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m)
    o.location, o.rotation_euler = poz, rot
    b = o.modifiers.new('b', 'BEVEL'); b.width = zaobl; b.segments = 5; b.limit_method = 'NONE'
    if rod: o.parent = rod
    return o

def okretanje(ime, profil, m, n=128, sx=1, sy=1, stepen=2):
    """tijelo od profila (r, z); stepen > 2 daje zaobljen pravougaonik umjesto kruga"""
    v, f = [], []
    for r, z in profil:
        for i in range(n):
            a = 2 * pi * i / n; c, s = cos(a), sin(a)
            v.append((r * sx * math.copysign(abs(c) ** (2 / stepen), c), r * sy * math.copysign(abs(s) ** (2 / stepen), s), z))
    for j in range(len(profil) - 1):
        for i in range(n):
            f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    return mreza(ime, v, f, m)

# ---------- materijali ----------
PAPIR = bump(mat('papir', '#f7f5f1', .95, Subsurface_Weight=.12, Subsurface_Scale=.08), 'ShaderNodeTexVoronoi', 5.2, .4, .04)
KARTON = bump(mat('karton', '#b08a66', .9), 'ShaderNodeTexNoise', 40, .15, .02)
KERAMIKA = mat('keramika', '#f4f4f6', .18, Coat_Weight=.5)

# ---------- papir ----------
# mjesta gdje na papiru nešto stoji: tu je papir ravan
RAVNO = [(S + 7.6, 1.6), (2 * S + 6.6, 2.8), (4 * S + 6.6, 2.8), (5 * S + 6.0, 1.7), (3 * S + 6.4, 3.4), (6 * S + 3.6, 5.0), (7 * S + 3.3, 1.9), (7 * S + 7.3, 2.2)]
def mir(x):
    return min([1] + [min(1, max(0, (abs(x - c) - w) / 1.6)) ** 2 for c, w in RAVNO])

def visina(x, y):
    return .012 + (valovi(x, y) - .012) * mir(x)

def valovi(x, y):
    a = .5 + .5 * sin(x * .83 + .7 * sin(x * .31)); b = .5 + .5 * sin(x * 1.57 + 1.3)
    return .012 + .34 * a ** 3 * (1 + .35 * y) + .09 * b ** 4 * (1 - .4 * y)

def sredina(x): return .22 * sin(x * .27) + .1 * sin(x * .61 + 1)

def traka(x0, x1):
    nx, ny = int((x1 - x0) * 26), 26; v, f = [], []
    for i in range(nx + 1):
        for j in range(ny + 1):
            x = x0 + (x1 - x0) * i / nx; t = j / ny * 2 - 1
            if x1 == KRAJ and i == nx:                                   # otkinuta ivica
                x += .10 * sin(t * 9) + .07 * sin(t * 23 + 1) + .05 * sin(t * 51)
            g = min(1, max(0, (x - 1.6) / 2.2)) if x0 < 2 else 1          # ispod rolne je papir ravan
            v.append((x, sredina(x) * g + t * SIR / 2, visina(x, t) * g + .012 * (1 - g)))
    for i in range(nx):
        for j in range(ny):
            a = i * (ny + 1) + j; f.append((a, a + ny + 1, a + ny + 2, a + 1))
    o = mreza('traka', v, f, PAPIR)
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .02
    # perforacija: niz sitnih rupica
    CRNO = mat('perf', '#b9b3c4', 1)
    x = math.ceil(x0 / 5.4) * 5.4 + 2.7
    while x < x1 - .3:
        if x > 3.2:
            for k in range(30):
                t = -1 + (k + .5) / 15
                kutija('p', (.022, .062, .004), (x, sredina(x) + t * SIR / 2, visina(x, t) + .013), CRNO, .001)
        x += 5.4
    return o

def rolna(poz, R=2.05, r=.78, m=PAPIR, duz=SIR, rot=(0, 0, 0)):
    """rolna leži na boku, osa ide od gledaoca"""
    e = bpy.data.objects.new('rolna', None); sc.collection.objects.link(e); e.location = poz; e.rotation_euler = rot
    h = duz / 2
    ivica = [(R - .05, -h), (R - .015, -h + .015), (R, -h + .05), (R, h - .05), (R - .05, h)]
    o = okretanje('plast', ivica, m, 200); o.rotation_euler = (pi / 2, 0, 0); o.parent = e
    # čelo: namotani slojevi, svaki malo drugačije uvučen
    import random; rnd = random.Random(7); prof = []; q = r + .06; d = 0
    while q < R - .05:
        d = .6 * d + rnd.uniform(-.016, .016); prof += [(q, h + d - .012), (q + .012, h + d), (q + .026, h + d)]; q += .036
    prof.append((R - .05, h))
    c = okretanje('celo', prof, m, 200); c.rotation_euler = (pi / 2, 0, 0); c.parent = e
    tuba(e, r, duz)
    return e

def tuba(rod, r=.78, duz=SIR):
    h = duz / 2 + .015
    prof = [(r, -h), (r, h), (r + .055, h), (r + .055, -h), (r, -h)]
    o = okretanje('tuba', prof, KARTON, 128); o.rotation_euler = (pi / 2, 0, 0); o.parent = rod
    return o

# ---------- šta je na kojem slajdu ----------
x0 = (SL - 2) * S
if SL <= 3:
    rolna((3.0, 0, 2.05))
traka(max(3.0, x0 - S * .6), min(KRAJ, x0 + S * 1.6))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import predmeti; predmeti.dodaj(globals())

# ---------- pod, svjetlo, kamera ----------
pod = mreza('pod', [(-60, -60, 0), (170, -60, 0), (170, 90, 0), (-60, 90, 0)], [(0, 1, 2, 3)], mat('pod', '#8c86a0', 1)); pod.is_shadow_catcher = True
sun = bpy.data.lights.new('sunce', 'SUN'); sun.energy = 2.35; sun.angle = radians(13); sun.color = (1, .975, .94)
so = bpy.data.objects.new('sunce', sun); so.rotation_euler = (radians(38), radians(-34), 0); sc.collection.objects.link(so)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links
bg = n['Background']; co = n.new('ShaderNodeTexCoord'); sep = n.new('ShaderNodeSeparateXYZ'); ra = n.new('ShaderNodeValToRGB')
l.new(co.outputs['Generated'], sep.inputs[0]); l.new(sep.outputs['Z'], ra.inputs[0]); l.new(ra.outputs[0], bg.inputs[0])
ra.color_ramp.elements[0].position = .05; ra.color_ramp.elements[0].color = (.30, .29, .36, 1)
ra.color_ramp.elements[1].position = .75; ra.color_ramp.elements[1].color = (1, 1, 1, 1); bg.inputs[1].default_value = .62

cam = bpy.data.cameras.new('k'); cam.type = 'ORTHO'; cam.sensor_fit = 'HORIZONTAL'; cam.ortho_scale = S; cam.clip_end = 400
ko = bpy.data.objects.new('k', cam); sc.collection.objects.link(ko); sc.camera = ko
ko.rotation_euler = (pi / 2 - NAGIB, 0, 0)
# sredina papira (y=0, z=0) pada na 1120 px od vrha
dv = (1120 - 720) / 100
ko.location = (x0 + S / 2, -100 * cos(NAGIB) + dv * sin(NAGIB), 100 * sin(NAGIB) + dv * cos(NAGIB))

r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = 1080, 1440; r.resolution_percentage = int(SCALE * 100)
r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'Standard'
cy = sc.cycles; cy.samples = UZ; cy.use_denoising = True; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.max_bounces = 6
r.use_border = True; r.use_crop_to_border = False; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = 0, 1, .06, .62
r.filepath = os.path.join(os.path.abspath(OUT), f'sloj-{SL}.png')
bpy.ops.render.render(write_still=True)
