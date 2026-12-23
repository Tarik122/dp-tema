# Predmeti koji stoje na papiru. x je mjesto na cijeloj panorami (slajd 2 počinje na 0).
import bpy, math, os
from math import sin, cos, pi, radians

FONT = os.environ.get('LATO900', '')

def dodaj(G):
    S, sc, SIR, mat, bump, mreza, kutija, okretanje, rolna, tuba, sredina = [G[k] for k in
        'S sc SIR mat bump mreza kutija okretanje rolna tuba sredina'.split()]
    KRAJ = G['KRAJ']
    BIJELO = mat('bijelo', '#f6f6f8', .3, Coat_Weight=.3)
    NAR = mat('narandza', '#ee7a26', .22, Coat_Weight=.6, Coat_Roughness=.08)
    PLAVO = mat('plavo', '#3f60f5', .28, Coat_Weight=.5, Coat_Roughness=.1)
    SAPUN = bump(mat('sapun', '#f5efe2', .45, Subsurface_Weight=.35, Subsurface_Scale=.25), 'ShaderNodeTexNoise', 3, .12, .05)
    CRNO = mat('crno', '#1b1720', .3, Coat_Weight=.4)

    def grupa(x, y=0, z=.03, rz=0):
        e = bpy.data.objects.new('g', None); sc.collection.objects.link(e)
        e.location = (x, y + sredina(x), z); e.rotation_euler = (0, 0, rz); return e

    def natpis(tekst, vel, m, rod, poz, rot, povrsina=None, debljina=.008):
        c = bpy.data.curves.new('t', 'FONT'); c.body = tekst; c.size = vel; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = debljina
        c.space_character = .96
        if FONT: c.font = bpy.data.fonts.load(FONT)
        o = bpy.data.objects.new('t', c); sc.collection.objects.link(o)
        o.data.materials.append(m); o.location = poz; o.rotation_euler = rot; o.parent = rod
        if povrsina:                                   # savij tekst po obliku boce
            bpy.context.view_layer.update()
            me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
            import bmesh; b = bmesh.new(); b.from_mesh(me)
            for _ in range(3): bmesh.ops.subdivide_edges(b, edges=[e for e in b.edges if e.calc_length() > .08], cuts=1)
            bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(me); b.free()
            for v in me.vertices: v.co.z += povrsina(v.co.x)
            n = bpy.data.objects.new('t', me); sc.collection.objects.link(n); n.location = poz; n.rotation_euler = rot; n.parent = rod
            bpy.data.objects.remove(o)

    # ---- slajd 3: šampon ----
    g = grupa(S + 7.6, .1, .03, radians(-9))
    P = [(.0005, 0), (.86, 0), (.94, .03), (.98, .10), (1, .24), (1, 3.6), (.985, 3.95), (.94, 4.25), (.86, 4.48), (.74, 4.64), (.66, 4.70), (.64, 4.74), (.0005, 4.74)]
    sx, sy, st = 1.42, .80, 2.4
    okretanje('boca', P, PLAVO, 160, sx, sy, st).parent = g
    C = [(.0005, 4.77), (.68, 4.77), (.70, 4.79), (.70, 5.42), (.68, 5.49), (.62, 5.53), (.0005, 5.54)]
    okretanje('cep', C, BIJELO, 160, sx, sy, st).parent = g
    okretanje('zlijeb', [(.702, 4.96), (.706, 4.97), (.702, 4.98)], CRNO, 160, sx, sy, st).parent = g
    front = lambda x: sy * (1 - min(.97, abs(x) / sx) ** st) ** (1 / st)
    natpis('šampon', .74, BIJELO, g, (0, 0, 2.55), (pi / 2, 0, 0), front)

    # ---- posuda za sapun: puna (slajd 4 i 9), prazna (slajd 6) ----
    def posuda(x, puna, y=0, rz=0, k=1):
        g = grupa(x, y, .03, rz); g.scale = (k, k, k)
        P = [(.0005, .0), (.70, .0), (.74, .03), (.80, .16), (.93, .42), (.99, .54), (1.0, .575), (.985, .60), (.955, .59), (.90, .47), (.80, .27), (.72, .19), (.60, .165), (.0005, .16)]
        okretanje('posuda', P, NAR, 160, 2.0, 1.3, 2.7).parent = g
        for i in range(-3, 4):                          # rebra na dnu
            kutija('rebro', (.07, 1.15 - .05 * abs(i), .07), (i * .33, 0, .19), NAR, .03, rod=g)
        if puna:
            P = [(.0005, 0), (.72, 0), (.90, .06), (.98, .19), (1, .34), (.98, .49), (.90, .62), (.74, .69), (.4, .715), (.0005, .72)]
            s = okretanje('sapun', P, SAPUN, 160, 1.42, .86, 2.9); s.parent = g; s.location = (0, 0, .24); s.rotation_euler = (0, 0, radians(3))
            natpis('sapun', .62, SAPUN, g, (0, 0, .955), (0, 0, radians(3)), None, .018)
    posuda(2 * S + 6.6, True, 0, radians(-10), 1.32)
    posuda(4 * S + 6.6, False, 0, radians(-10), 1.32)

    # ---- slajd 5: paketić maramica, jedna već viri ----
    g = grupa(3 * S + 6.7, 0, .03, radians(-13))
    v, f = [], []; nx, nz = 60, 40                         # mekani jastučić
    P = [(.0005, 0), (.80, 0), (.93, .05), (.985, .2), (1, .45), (.985, .72), (.93, .88), (.80, .95), (.0005, .97)]
    okretanje('paket', P, PLAVO, 160, 2.15, 1.12, 5).parent = g
    okretanje('etiketa', [(.0005, .985), (.97, .985), (1, .975)], BIJELO, 120, 1.25, .66, 8).parent = g
    natpis('maramice', .52, PLAVO, g, (0, 0, .99), (0, 0, 0), None, .004)
    MAR = mat('maramica', '#ffffff', .95, Subsurface_Weight=.15, Subsurface_Scale=.1)
    for i in range(nx + 1):                                # maramica koja viri lijevo
        for j in range(nz + 1):
            t, u = i / nx, j / nz * 2 - 1
            v.append((-1.9 - 1.75 * t + .16 * t * sin(u * 2.2 + 1), u * (.72 + .30 * t), max(.03, .52 * (1 - t) ** 1.3 + .20 * sin(t * 3.1) + .11 * t * sin(u * 5.5 + t * 3) + .05 * sin(u * 11 + 2) * t)))
    for i in range(nx):
        for j in range(nz):
            a = i * (nz + 1) + j; f.append((a, a + nz + 1, a + nz + 2, a + 1))
    o = mreza('maramica', v, f, MAR); o.parent = g; q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .015

    # ---- slajd 7: pješčani sat, sav pijesak je gore ----
    g = grupa(5 * S + 6.0, 0, .03, radians(14)); g.scale = (.92, .92, .92)
    DRVO = bump(mat('drvo', '#e9dfcf', .5, Coat_Weight=.2), 'ShaderNodeTexNoise', 2.2, .1, .02)
    PIJ = bump(mat('pijesak', '#ee8031', .95), 'ShaderNodeTexNoise', 60, .5, .03)
    ploca = lambda z: [(.0005, z), (1.36, z), (1.42, z + .05), (1.42, z + .23), (1.36, z + .28), (.0005, z + .28)]
    for z in (0, 4.32): okretanje('ploca', ploca(z), DRVO, 128).parent = g
    for i in range(3):
        a = 2 * pi * i / 3 + radians(90 - 14)
        s = okretanje('stub', [(.09, .28), (.09, .9), (.115, 1.0), (.09, 1.1), (.075, 2.3), (.09, 3.5), (.115, 3.6), (.09, 3.7), (.09, 4.32)], DRVO, 40)
        s.location = (1.18 * cos(a), 1.18 * sin(a), 0); s.parent = g
    def r_st(z):                                        # unutrašnji oblik stakla
        t = abs(z - 2.3) / 2.02; return .07 + .93 * (1 - (1 - min(1, t * 1.25)) ** 2) ** .9 * (1 if t < .82 else max(.05, 1 - ((t - .82) / .18) ** 2.4) ** .5)
    st_ = bpy.data.materials.new('staklo'); st_.use_nodes = True; n, l = st_.node_tree.nodes, st_.node_tree.links; n.clear()
    out, mx, tr, gl, lw = [n.new('ShaderNode' + k) for k in ('OutputMaterial', 'MixShader', 'BsdfTransparent', 'BsdfGlossy', 'LayerWeight')]
    gl.inputs['Roughness'].default_value = .03; lw.inputs['Blend'].default_value = .10; tr.inputs[0].default_value = (.96, .95, 1, 1)
    l.new(lw.outputs['Facing'], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(gl.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])
    zz = [.28 + 4.04 * i / 90 for i in range(91)]
    okretanje('staklo', [(r_st(z), z) for z in zz], st_, 96).parent = g
    gore = [z for z in zz if 2.33 < z < 3.78]
    okretanje('pijesak', [(.0005, 2.33)] + [(r_st(z) - .035, z) for z in gore] + [(.55, 3.80), (.0005, 3.86)], PIJ, 96).parent = g

    # ---- slajd 8: harmonika, viri već na kraju slajda 7 ----
    g = grupa(6 * S + 3.9, .1, .06, radians(-7))
    H = 4.5; D = 1.9
    MIJEH = mat('mijeh', '#efe9df', .7); RUB = mat('rub', '#2a2030', .45)
    BISER = mat('biser', '#fbfaf6', .2, Coat_Weight=.6); MET = mat('metal', '#d8d4dc', .25, Metallic=1.0)
    kutija('desno', (1.5, D, H), (-2.35, 0, H / 2), NAR, .16, rod=g)
    kutija('lijevo', (1.25, D, H - .3), (3.15, .0, (H - .3) / 2 + .18), NAR, .16, (0, radians(5), 0), rod=g)
    # mijeh: nabori se gore šire kao lepeza
    k = 13; xa, xb = -1.6, 2.52
    for i in range(k):
        t = (i + .5) / k; xx = xa + (xb - xa) * t; nag = radians(5) * t; w = (xb - xa) / k
        v, f = [], []; h0, h1, d0 = .22 + .12 * t, H - .22 - .02 * t, D / 2 - .06
        for (dx, u) in ((-w / 2, .2), (0, 0), (w / 2, .2)):
            for (yy, zz_) in ((-1, 0), (1, 0), (1, 1), (-1, 1)):
                z = (h0 + u) if zz_ == 0 else (h1 - u); y = yy * (d0 - u)
                v.append((xx + dx + sin(nag) * (z - H / 2), y, z))
        for a in (0, 4): f += [(a + j, a + (j + 1) % 4, a + 4 + (j + 1) % 4, a + 4 + j) for j in range(4)]
        mreza('nabor', v, f, MIJEH, False).parent = g
        v2 = [(xx + dx + sin(nag) * (z - H / 2), y, z) for dx in (-.035, .035) for (y, z) in ((-d0 - .02, h0 - .02), (d0 + .02, h0 - .02), (d0 + .02, h1 + .02), (-d0 - .02, h1 + .02))]
        mreza('rub', v2, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (0, 3, 2, 1), (4, 5, 6, 7)], RUB, False).parent = g
    # klavijatura
    kutija('daska', (1.5, .5, H - .2), (-3.65, -.45, H / 2), NAR, .1, rod=g)
    n_ = 13; kh = (H - .5) / n_
    for i in range(n_):
        kutija('tipka', (1.42, .2, kh - .025), (-3.72, -.78, .25 + kh * (i + .5)), BISER, .035, rod=g)
        if i % 7 not in (2, 6) and i < n_ - 1:
            kutija('crna', (.86, .2, kh * .56), (-3.42, -.93, .25 + kh * (i + 1)), CRNO, .04, rod=g)
    # rešetka i registri
    for i in range(9): kutija('resetka', (.075, .03, 2.6), (-2.82 + i * .118, -D / 2 - .005, H / 2 + .35), RUB, .012, rod=g)
    for i in range(5): kutija('registar', (.17, .1, .30), (-2.78 + i * .215, -D / 2 - .03, .62), BISER, .04, rod=g)
    for i in range(7):
        for j in range(3):
            d = okretanje('dugme', [(.0005, .1), (.07, .1), (.095, .07), (.095, 0)], BISER, 24); d.parent = g
            d.location = (2.86 + j * .28 + .05 * (i - 3), -D / 2 + .0, .95 + i * .42); d.rotation_euler = (pi / 2, 0, 0)

    # ---- slajd 9: Prva gimnazija ima i jedno i drugo ----
    r = rolna((7 * S + 3.3, .3 + sredina(7 * S + 3.3), SIR * .88 / 2 + .05), 1.7, .62, duz=SIR * .88, rot=(pi / 2 * -1, 0, 0))
    posuda(7 * S + 7.3, True, -.1, radians(-10), 1.0)

    # ---- slajd 10: ostala je samo kartonska rolna ----
    e = bpy.data.objects.new('kraj', None); sc.collection.objects.link(e)
    e.location = (KRAJ + 2.7, .1, .84); e.rotation_euler = (0, 0, radians(38)); tuba(e)
