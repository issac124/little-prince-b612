"""
The Little Prince — B612 & All 8 Story Planets
Blender 5.3.0 Procedural 3D Miniature World Generator

Builds:
  1. Asteroid B-612 (Home: Rose under Glass Dome, 3 Volcanoes, Baobab sprouts, Sunset Chair, Watering Can)
  2. Asteroid 325   (The King: Royal Throne, Oversized Ermine Crimson Mantle, Crown, Scepter)
  3. Asteroid 326   (The Vain Man: Spotlight Stage, Ornate Mirror, Dapper Top Hat, Star Pillars)
  4. Asteroid 327   (The Tippler: Tavern Table, Stool, Cluster of Emerald & Amber Bottles)
  5. Asteroid 328   (The Businessman: Counting Desk, Ledgers, Brass Abacus, Jar of Captured Stars)
  6. Asteroid 329   (The Lamplighter: Tiniest Asteroid, Vintage Parisian Streetlamp, Wooden Ladder)
  7. Asteroid 330   (The Geographer: Largest Asteroid, Giant Atlas Desk, Brass Armillary Sphere, Telescope)
  8. Earth          (Sahara Dunes, Little Fox, Crashed Biplane, Stone Desert Well, Golden Wheat Field)
  9. The Little Prince (Golden tousled hair, emerald coat, flowing golden scarf, boots)

Exports:
  - public/models/<name>.glb  (individual GLB assets for Three.js)
  - blender/little_prince_b612.blend  (complete inspectable Blender constellation scene)
"""

import os
import math
import random
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(SCRIPT_DIR)
EXPORT_DIR = os.path.join(PROJECT_DIR, "public", "models")
BLEND_PATH = os.path.join(SCRIPT_DIR, "little_prince_b612.blend")

os.makedirs(EXPORT_DIR, exist_ok=True)


# ---------------------------------------------------------------------------
# Scene & Material Helpers
# ---------------------------------------------------------------------------
def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'


def hex_to_rgba(hex_str, alpha=1.0):
    h = hex_str.lstrip('#')
    r = int(h[0:2], 16) / 255.0
    g = int(h[2:4], 16) / 255.0
    b = int(h[4:6], 16) / 255.0
    # sRGB to linear
    def s2l(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (s2l(r), s2l(g), s2l(b), alpha)


MAT_CACHE = {}


def make_mat(name, color_hex, roughness=0.72, metallic=0.0,
             emission_hex=None, emission_strength=0.0,
             alpha=1.0, transmission=0.0, coat=0.0):
    if name in MAT_CACHE:
        return MAT_CACHE[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_to_rgba(color_hex, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = alpha
    if "Transmission Weight" in bsdf.inputs and transmission > 0:
        bsdf.inputs["Transmission Weight"].default_value = transmission
    if "Coat Weight" in bsdf.inputs and coat > 0:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emission_hex and emission_strength > 0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = hex_to_rgba(emission_hex, 1.0)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    if alpha < 1.0 or transmission > 0:
        mat.blend_method = 'BLEND' if hasattr(mat, 'blend_method') else 'HASHED'
    MAT_CACHE[name] = mat
    return mat


def assign_mat(obj, mat):
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)


def set_smooth(obj):
    if obj.type != 'MESH':
        return
    for poly in obj.data.polygons:
        poly.use_smooth = True


def link_to_collection(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


def new_collection(name):
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col


def sphere_point_and_rot(theta, phi, radius):
    """
    Spherical coordinates (Z-up in Blender):
      phi   = polar angle from +Z North Pole (0 = top, pi/2 = equator, pi = bottom)
      theta = azimuth angle around Z
    Returns (position Vector, rotation Matrix so local +Z points radially outward).
    """
    x = radius * math.sin(phi) * math.cos(theta)
    y = radius * math.sin(phi) * math.sin(theta)
    z = radius * math.cos(phi)
    pos = Vector((x, y, z))
    normal = pos.normalized()
    up_ref = Vector((0, 0, 1))
    if abs(normal.dot(up_ref)) > 0.999:
        rot_quat = Vector((0, 0, 1)).rotation_difference(normal)
    else:
        rot_quat = Vector((0, 0, 1)).rotation_difference(normal)
    return pos, rot_quat


def place_on_planet(obj, theta, phi, radius, sink=0.05, spin=0.0, parent=None):
    pos, rot_quat = sphere_point_and_rot(theta, phi, radius - sink)
    obj.location = pos
    # Apply local spin around Z before aligning to normal
    spin_quat = Euler((0, 0, spin), 'XYZ').to_quaternion()
    obj.rotation_mode = 'QUATERNION'
    obj.rotation_quaternion = rot_quat @ spin_quat
    if parent:
        obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# Mesh Primitives via bmesh (fast, clean, no context-mode pitfalls)
# ---------------------------------------------------------------------------
def create_mesh_obj(name, bm, col, mat=None, smooth=True):
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    if mat:
        assign_mat(obj, mat)
    if smooth:
        set_smooth(obj)
    return obj


def make_organic_planet(name, radius, col, mat, subdivisions=4,
                        bump_amp=0.05, crater_specs=None, seed=1):
    """Creates a charming hand-sculpted miniature asteroid with gentle hills & craters."""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdivisions, radius=radius)

    rng = random.Random(seed)
    # Random harmonic frequencies for gentle storybook terrain
    waves = [
        (rng.uniform(1.5, 3.2), rng.uniform(0, 6.28), rng.uniform(1.5, 3.2), rng.uniform(0, 6.28))
        for _ in range(4)
    ]

    for v in bm.verts:
        n = v.co.normalized()
        disp = 0.0
        for fx, px, fy, py in waves:
            disp += math.sin(n.x * fx + px) * math.cos(n.y * fy + py) * math.sin(n.z * (fx * 0.8) + px)
        disp *= (bump_amp / len(waves)) * 2.2

        # Subtle craters
        if crater_specs:
            for c_theta, c_phi, c_ang_r, c_depth in crater_specs:
                c_dir = Vector((
                    math.sin(c_phi) * math.cos(c_theta),
                    math.sin(c_phi) * math.sin(c_theta),
                    math.cos(c_phi),
                ))
                ang = math.acos(max(-1.0, min(1.0, n.dot(c_dir))))
                if ang < c_ang_r:
                    t = ang / c_ang_r
                    # Soft bowl with gentle raised rim
                    bowl = -c_depth * math.cos(t * math.pi * 0.5) ** 2
                    rim = c_depth * 0.28 * math.exp(-((t - 0.88) / 0.16) ** 2)
                    disp += bowl + rim

        v.co = n * (radius + disp)

    return create_mesh_obj(name, bm, col, mat, smooth=True)


def make_box(name, size_xyz, col, mat, offset_z=0.0, bevel=0.02):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size_xyz), verts=bm.verts)
    bmesh.ops.translate(bm, vec=Vector((0, 0, offset_z)), verts=bm.verts)
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect='EDGES')
    return create_mesh_obj(name, bm, col, mat, smooth=True)


def make_cylinder(name, r_bottom, r_top, depth, col, mat, segs=20, offset_z=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=segs,
        radius1=r_bottom, radius2=r_top, depth=depth
    )
    oz = depth * 0.5 if offset_z is None else offset_z
    bmesh.ops.translate(bm, vec=Vector((0, 0, oz)), verts=bm.verts)
    return create_mesh_obj(name, bm, col, mat, smooth=True)


def make_sphere(name, radius, col, mat, segs=18, rings=12, scale=(1, 1, 1), offset=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=radius)
    bmesh.ops.scale(bm, vec=Vector(scale), verts=bm.verts)
    bmesh.ops.translate(bm, vec=Vector(offset), verts=bm.verts)
    return create_mesh_obj(name, bm, col, mat, smooth=True)


def make_torus(name, major_r, minor_r, col, mat, major_segs=28, minor_segs=12, offset=(0, 0, 0)):
    bm = bmesh.new()
    verts_ring = []
    for i in range(major_segs):
        a = 2.0 * math.pi * i / major_segs
        ca, sa = math.cos(a), math.sin(a)
        ring = []
        for j in range(minor_segs):
            b = 2.0 * math.pi * j / minor_segs
            cb, sb = math.cos(b), math.sin(b)
            r = major_r + minor_r * cb
            v = bm.verts.new((r * ca + offset[0], r * sa + offset[1], minor_r * sb + offset[2]))
            ring.append(v)
        verts_ring.append(ring)
    for i in range(major_segs):
        ni = (i + 1) % major_segs
        for j in range(minor_segs):
            nj = (j + 1) % minor_segs
            bm.faces.new((verts_ring[i][j], verts_ring[ni][j], verts_ring[ni][nj], verts_ring[i][nj]))
    return create_mesh_obj(name, bm, col, mat, smooth=True)


def make_group_empty(name, col, parent=None):
    empty = bpy.data.objects.new(name, None)
    col.objects.link(empty)
    if parent:
        empty.parent = parent
    return empty


def add_surface_pebbles(col, parent, radius, mat_list, count=18, seed=42, scale_range=(0.05, 0.14)):
    rng = random.Random(seed)
    for i in range(count):
        theta = rng.uniform(0, math.tau)
        phi = math.acos(rng.uniform(-0.85, 0.85))
        s = rng.uniform(*scale_range)
        peb = make_sphere(
            f"Pebble_{seed}_{i}", s, col, rng.choice(mat_list),
            segs=8, rings=6, scale=(1.2, 0.9, 0.55)
        )
        place_on_planet(peb, theta, phi, radius, sink=s * 0.3, spin=rng.uniform(0, 6.28), parent=parent)


def add_grass_tufts(col, parent, radius, mat, spots):
    for idx, (theta, phi, scale) in enumerate(spots):
        tuft = make_group_empty(f"GrassTuft_{idx}", col, parent=parent)
        for b in range(5):
            ang = b * (math.tau / 5.0) + idx * 0.7
            blade = make_cylinder(
                f"Blade_{idx}_{b}", 0.028 * scale, 0.003, 0.24 * scale,
                col, mat, segs=6
            )
            blade.parent = tuft
            blade.location = (math.cos(ang) * 0.03 * scale, math.sin(ang) * 0.03 * scale, 0)
            blade.rotation_euler = (math.sin(ang) * 0.35, -math.cos(ang) * 0.35, ang)
        place_on_planet(tuft, theta, phi, radius, sink=0.04, parent=parent)


# ===========================================================================
# 1. ASTEROID B-612 (HOME: ROSE UNDER GLASS DOME, 3 VOLCANOES, BAOBABS, CHAIR)
# ===========================================================================
def build_planet_b612():
    col = new_collection("Planet_B612")
    root = make_group_empty("B612_Root", col)
    R = 2.6

    # Materials
    m_soil = make_mat("B612_Soil", "#C9A875", roughness=0.84)
    m_moss = make_mat("B612_Moss", "#7FA66B", roughness=0.85)
    m_volcano = make_mat("B612_Volcano", "#7D6154", roughness=0.88)
    m_lava = make_mat("B612_Lava", "#FF7B3A", roughness=0.35, emission_hex="#FF6A2B", emission_strength=3.2)
    m_smoke = make_mat("B612_Smoke", "#FFF2E2", roughness=0.9, alpha=0.68)
    m_stem = make_mat("Rose_Stem", "#3E7A47", roughness=0.68)
    m_petal_outer = make_mat("Rose_Petal_Outer", "#E63B5B", roughness=0.42, emission_hex="#C92244", emission_strength=0.45)
    m_petal_inner = make_mat("Rose_Petal_Inner", "#FF6B8A", roughness=0.38, emission_hex="#FF4769", emission_strength=0.85)
    m_glass = make_mat("Glass_Dome", "#EBF7FF", roughness=0.06, alpha=0.22, transmission=0.85, coat=0.6)
    m_gold_rim = make_mat("Brass_Gold", "#E6B85C", roughness=0.28, metallic=0.85)
    m_wood = make_mat("Warm_Wood", "#8C5A3C", roughness=0.76)
    m_baobab = make_mat("Baobab_Bark", "#6E5242", roughness=0.86)
    m_can = make_mat("Watering_Can", "#5E96AE", roughness=0.36, metallic=0.45)
    m_pebble = make_mat("B612_Pebble", "#A88B64", roughness=0.85)

    # Planet body
    craters = [
        (0.8, 1.3, 0.32, 0.10),
        (2.7, 1.9, 0.28, 0.08),
        (4.8, 2.2, 0.35, 0.11),
        (5.4, 0.9, 0.24, 0.07),
    ]
    body = make_organic_planet("B612_Body", R, col, m_soil, subdivisions=4, bump_amp=0.08, crater_specs=craters, seed=612)
    body.parent = root

    # Soft mossy hilltop patch seamlessly hugging the North Pole under the Rose
    moss_cap = make_sphere("B612_MossCap", 1.32, col, m_moss, segs=28, rings=14, scale=(1.0, 1.0, 0.28))
    place_on_planet(moss_cap, 0.0, 0.04, R, sink=0.28, parent=root)

    # Charming miniature wildflowers & warm mossy patches around B612
    m_flower_y = make_mat("B612_FlowerY", "#FFE169", roughness=0.5, emission_hex="#FFD23F", emission_strength=0.6)
    m_flower_p = make_mat("B612_FlowerP", "#FFA3B5", roughness=0.5, emission_hex="#FF7597", emission_strength=0.5)
    rng_f = random.Random(6129)
    for fi in range(26):
        f_th = rng_f.uniform(0, math.tau)
        f_ph = rng_f.uniform(0.28, 2.2)
        f_mat = m_flower_y if fi % 2 == 0 else m_flower_p
        fl = make_sphere(f"B612_Wildflower_{fi}", rng_f.uniform(0.032, 0.055), col, f_mat, segs=8, rings=6)
        place_on_planet(fl, f_th, f_ph, R + 0.03, sink=0.0, parent=root)

    # --- THE ROSE UNDER GLASS DOME (Hero Feature at North Pole) ---
    rose_group = make_group_empty("B612_RoseGroup", col, parent=root)
    # Brass base ring
    base_ring = make_cylinder("Rose_Base", 0.54, 0.56, 0.08, col, m_gold_rim, segs=32)
    base_ring.parent = rose_group
    # Soil mound inside dome
    mound = make_sphere("Rose_Mound", 0.46, col, m_moss, segs=20, rings=10, scale=(1, 1, 0.25), offset=(0, 0, 0.05))
    mound.parent = rose_group

    # Curved stem
    for i in range(6):
        t = i / 5.0
        seg = make_cylinder(f"Rose_Stem_{i}", 0.028 - t * 0.006, 0.025 - t * 0.006, 0.14, col, m_stem, segs=10)
        seg.parent = rose_group
        seg.location = (math.sin(t * 1.4) * 0.06, 0.0, 0.08 + i * 0.11)
        seg.rotation_euler = (0, math.cos(t * 1.4) * 0.16, 0)

    # Leaves
    for side, z_h, rot_z in [(-1, 0.32, 0.3), (1, 0.46, 3.2)]:
        leaf = make_sphere(f"Rose_Leaf_{side}", 0.13, col, m_stem, segs=12, rings=8, scale=(1.5, 0.65, 0.14))
        leaf.parent = rose_group
        leaf.location = (side * 0.13, 0.0, z_h)
        leaf.rotation_euler = (0.2, side * 0.45, rot_z)

    # Layered Rose Bloom (sculpted petals spiraling out)
    bloom_center = Vector((0.06, 0.0, 0.78))
    core = make_sphere("Rose_Core", 0.085, col, m_petal_inner, segs=14, rings=10, scale=(1.0, 1.0, 1.15), offset=bloom_center)
    core.parent = rose_group
    # Inner & outer petal rings
    for ring_idx, (count, rad, tilt, p_scale, mat_p) in enumerate([
        (5, 0.09, 0.35, (0.11, 0.085, 0.14), m_petal_inner),
        (7, 0.14, 0.68, (0.14, 0.10, 0.15), m_petal_outer),
        (8, 0.18, 1.02, (0.15, 0.11, 0.13), m_petal_outer),
    ]):
        for p in range(count):
            ang = p * (math.tau / count) + ring_idx * 0.45
            petal = make_sphere(f"Rose_Petal_{ring_idx}_{p}", 1.0, col, mat_p, segs=10, rings=8, scale=(p_scale[0], p_scale[1] * 0.35, p_scale[2]))
            petal.parent = rose_group
            petal.location = bloom_center + Vector((math.cos(ang) * rad, math.sin(ang) * rad, -0.02 * ring_idx))
            petal.rotation_euler = (math.sin(ang) * tilt, -math.cos(ang) * tilt, ang + math.pi * 0.5)

    # Glass Cloche Dome (cylinder + hemispherical top + tiny glass knob)
    bm_dome = bmesh.new()
    # Build smooth dome profile by revolving points
    segs = 28
    profile = []
    for k in range(8):
        z = 0.08 + k * (0.68 / 7.0)
        profile.append((0.50, z))
    for k in range(1, 11):
        a = (k / 10.0) * (math.pi * 0.5)
        r = 0.50 * math.cos(a)
        z = 0.76 + 0.46 * math.sin(a)
        profile.append((max(0.015, r), z))

    rings = []
    for r, z in profile:
        ring = []
        for s in range(segs):
            ang = s * math.tau / segs
            ring.append(bm_dome.verts.new((r * math.cos(ang), r * math.sin(ang), z)))
        rings.append(ring)
    for i in range(len(rings) - 1):
        for s in range(segs):
            ns = (s + 1) % segs
            bm_dome.faces.new((rings[i][s], rings[i][ns], rings[i + 1][ns], rings[i + 1][s]))
    dome = create_mesh_obj("Rose_GlassDome", bm_dome, col, m_glass, smooth=True)
    dome.parent = rose_group
    knob = make_sphere("Rose_DomeKnob", 0.055, col, m_gold_rim, segs=12, rings=8, offset=(0, 0, 1.25))
    knob.parent = rose_group

    place_on_planet(rose_group, 0.2, 0.14, R, sink=0.06, parent=root)

    # --- THREE MINIATURE VOLCANOES (2 Active + 1 Extinct) ---
    volcano_configs = [
        ("Volcano_Active1", 1.15, 0.78, 0.55, 0.62, True),
        ("Volcano_Active2", 2.05, 0.92, 0.46, 0.50, True),
        ("Volcano_Extinct", 3.55, 0.85, 0.42, 0.44, False),
    ]
    for vname, theta, phi, base_r, height, active in volcano_configs:
        vgroup = make_group_empty(vname, col, parent=root)
        # Sculpted volcano cone with recessed caldera
        bm_v = bmesh.new()
        segs = 20
        rings_spec = [
            (base_r, 0.0),
            (base_r * 0.72, height * 0.48),
            (base_r * 0.42, height * 0.92),
            (base_r * 0.36, height),
            (base_r * 0.24, height * 0.76),
        ]
        v_rings = []
        for ri, (rr, zz) in enumerate(rings_spec):
            ring = []
            for s in range(segs):
                ang = s * math.tau / segs
                wobble = 1.0 + 0.06 * math.sin(ang * 3.0 + ri)
                ring.append(bm_v.verts.new((rr * wobble * math.cos(ang), rr * wobble * math.sin(ang), zz)))
            v_rings.append(ring)
        for i in range(len(v_rings) - 1):
            for s in range(segs):
                ns = (s + 1) % segs
                bm_v.faces.new((v_rings[i][s], v_rings[i][ns], v_rings[i + 1][ns], v_rings[i + 1][s]))
        # Cap bottom & inner crater
        bm_v.faces.new(v_rings[-1])
        cone = create_mesh_obj(f"{vname}_Cone", bm_v, col, m_volcano, smooth=True)
        cone.parent = vgroup

        if active:
            lava = make_sphere(f"{vname}_Lava", base_r * 0.26, col, m_lava, segs=12, rings=8, scale=(1, 1, 0.35), offset=(0, 0, height * 0.84))
            lava.parent = vgroup
            # Stylized rising smoke puffs
            for sp_i, (dz, dr, dx) in enumerate([(0.24, 0.11, 0.03), (0.46, 0.15, -0.05), (0.72, 0.19, 0.06)]):
                puff = make_sphere(f"{vname}_Smoke_{sp_i}", dr, col, m_smoke, segs=10, rings=8, offset=(dx, 0.02 * sp_i, height + dz))
                puff.parent = vgroup

        place_on_planet(vgroup, theta, phi, R, sink=0.10, parent=root)

    # --- SUNSET WOODEN CHAIR (Little Prince watches 44 sunsets) ---
    chair = make_group_empty("B612_SunsetChair", col, parent=root)
    seat = make_box("Chair_Seat", (0.28, 0.26, 0.035), col, m_wood, offset_z=0.22, bevel=0.008)
    seat.parent = chair
    back = make_box("Chair_Back", (0.28, 0.035, 0.28), col, m_wood, offset_z=0.37, bevel=0.008)
    back.location = (0, -0.11, 0)
    back.parent = chair
    for lx in (-0.11, 0.11):
        for ly in (-0.10, 0.10):
            leg = make_cylinder(f"Chair_Leg_{lx}_{ly}", 0.018, 0.018, 0.22, col, m_wood, segs=8)
            leg.location = (lx, ly, 0)
            leg.parent = chair
    place_on_planet(chair, 4.9, 0.65, R, sink=0.04, spin=0.8, parent=root)

    # --- WATERING CAN (next to Rose) ---
    can = make_group_empty("B612_WateringCan", col, parent=root)
    can_body = make_cylinder("Can_Body", 0.11, 0.09, 0.20, col, m_can, segs=16)
    can_body.parent = can
    spout = make_cylinder("Can_Spout", 0.025, 0.016, 0.22, col, m_can, segs=10)
    spout.location = (0.14, 0, 0.10)
    spout.rotation_euler = (0, 0.95, 0)
    spout.parent = can
    nozzle = make_cylinder("Can_Nozzle", 0.018, 0.042, 0.05, col, m_gold_rim, segs=12)
    nozzle.location = (0.23, 0, 0.22)
    nozzle.rotation_euler = (0, 0.95, 0)
    nozzle.parent = can
    handle = make_torus("Can_Handle", 0.08, 0.014, col, m_can, major_segs=16, minor_segs=8, offset=(-0.09, 0, 0.11))
    handle.rotation_euler = (math.pi * 0.5, 0, 0)
    handle.parent = can
    place_on_planet(can, 5.75, 0.52, R, sink=0.03, spin=1.2, parent=root)

    # --- BAOBAB SPROUTS (tiny stylized storybook baobab seedlings) ---
    for idx, (th, ph, sc) in enumerate([(2.8, 1.55, 1.0), (4.2, 1.75, 0.85), (0.4, 2.25, 0.95)]):
        bao = make_group_empty(f"Baobab_{idx}", col, parent=root)
        trunk = make_cylinder(f"Bao_Trunk_{idx}", 0.12 * sc, 0.065 * sc, 0.34 * sc, col, m_baobab, segs=12)
        trunk.parent = bao
        for b_i, (bx, by, bz, br) in enumerate([
            (0.08, 0.04, 0.36, 0.11), (-0.09, 0.02, 0.34, 0.10), (0.0, -0.07, 0.40, 0.12)
        ]):
            canopy = make_sphere(f"Bao_Leaf_{idx}_{b_i}", br * sc, col, m_moss, segs=10, rings=8,
                                 scale=(1.2, 1.1, 0.75), offset=(bx * sc, by * sc, bz * sc))
            canopy.parent = bao
        place_on_planet(bao, th, ph, R, sink=0.06, parent=root)

    add_grass_tufts(col, root, R, m_moss, [
        (0.9, 0.45, 1.0), (4.4, 0.95, 0.9), (5.3, 1.25, 1.1), (1.7, 1.45, 0.85)
    ])
    add_surface_pebbles(col, root, R, [m_pebble, m_volcano], count=20, seed=612)
    return col, root, R


# ===========================================================================
# 2. ASTEROID 325 — THE KING (THRONE, OVERSIZED ERMINE ROBE, CROWN, SCEPTER)
# ===========================================================================
def build_planet_king():
    col = new_collection("Planet_325_King")
    root = make_group_empty("King_Root", col)
    R = 2.1

    m_stone = make_mat("King_Stone", "#4B3B59", roughness=0.82)
    m_crimson = make_mat("King_Crimson", "#9E1B32", roughness=0.72)
    m_ermine = make_mat("King_Ermine", "#F7F2E8", roughness=0.88)
    m_ermine_dot = make_mat("King_ErmineDot", "#231E29", roughness=0.7)
    m_gold = make_mat("King_Gold", "#F0C351", roughness=0.22, metallic=0.9, emission_hex="#D49B2A", emission_strength=0.25)
    m_ruby = make_mat("King_Ruby", "#FF2E54", roughness=0.18, emission_hex="#FF2E54", emission_strength=1.4)

    body = make_organic_planet("King_Body", R, col, m_stone, subdivisions=4, bump_amp=0.05, seed=325)
    body.parent = root

    # Giant Crimson Ermine Mantle draping over top half of the planet!
    bm_cape = bmesh.new()
    segs = 32
    rings = 14
    cape_rings = []
    for r_i in range(rings):
        t = r_i / (rings - 1)
        phi = 0.04 + t * 1.48  # drapes past upper hemisphere
        ring = []
        for s in range(segs):
            th = s * math.tau / segs
            pleat = 0.045 * math.sin(th * 9.0) * (t ** 1.3)
            rad = R + 0.075 + pleat
            x = rad * math.sin(phi) * math.cos(th)
            y = rad * math.sin(phi) * math.sin(th)
            z = rad * math.cos(phi)
            ring.append(bm_cape.verts.new((x, y, z)))
        cape_rings.append(ring)
    for r_i in range(rings - 1):
        for s in range(segs):
            ns = (s + 1) % segs
            bm_cape.faces.new((cape_rings[r_i][s], cape_rings[r_i][ns], cape_rings[r_i + 1][ns], cape_rings[r_i + 1][s]))
    cape = create_mesh_obj("King_Mantle", bm_cape, col, m_crimson, smooth=True)
    cape.parent = root

    # Fluffy White Ermine Trim Ring around the equator hem of the mantle
    trim = make_torus("King_ErmineTrim", R + 0.09, 0.13, col, m_ermine, major_segs=36, minor_segs=10, offset=(0, 0, 0.12))
    trim.parent = root
    for i in range(18):
        ang = i * math.tau / 18.0
        dot = make_sphere(f"Ermine_Dot_{i}", 0.032, col, m_ermine_dot, segs=8, rings=6,
                          offset=((R + 0.21) * math.cos(ang), (R + 0.21) * math.sin(ang), 0.12))
        dot.parent = root

    # Ornate Royal Throne at North Pole
    throne = make_group_empty("King_Throne", col, parent=root)
    dais = make_cylinder("Throne_Dais", 0.72, 0.66, 0.14, col, m_gold, segs=24)
    dais.parent = throne
    seat = make_box("Throne_Seat", (0.58, 0.52, 0.24), col, m_gold, offset_z=0.26, bevel=0.03)
    seat.parent = throne
    cushion = make_box("Throne_Cushion", (0.48, 0.44, 0.10), col, m_crimson, offset_z=0.41, bevel=0.04)
    cushion.parent = throne
    backrest = make_box("Throne_Back", (0.58, 0.10, 0.95), col, m_gold, offset_z=0.82, bevel=0.03)
    backrest.location = (0, -0.22, 0)
    backrest.parent = throne
    back_pad = make_box("Throne_BackPad", (0.42, 0.08, 0.76), col, m_crimson, offset_z=0.84, bevel=0.03)
    back_pad.location = (0, -0.19, 0)
    back_pad.parent = throne
    for sx in (-0.28, 0.28):
        arm = make_box(f"Throne_Arm_{sx}", (0.09, 0.48, 0.22), col, m_gold, offset_z=0.48, bevel=0.02)
        arm.location = (sx, 0.0, 0)
        arm.parent = throne
        finial = make_sphere(f"Throne_Finial_{sx}", 0.075, col, m_gold, offset=(sx, -0.22, 1.34))
        finial.parent = throne

    # Floating Golden Crown above the Throne
    crown = make_group_empty("King_Crown", col, parent=throne)
    crown.location = (0, 0.04, 1.56)
    band = make_torus("Crown_Band", 0.22, 0.045, col, m_gold, major_segs=24, minor_segs=10)
    band.parent = crown
    for i in range(6):
        ang = i * math.tau / 6.0
        spike = make_cylinder(f"Crown_Spike_{i}", 0.048, 0.012, 0.18, col, m_gold, segs=8)
        spike.location = (0.21 * math.cos(ang), 0.21 * math.sin(ang), 0.03)
        spike.parent = crown
        gem = make_sphere(f"Crown_Gem_{i}", 0.034, col, m_ruby, offset=(0.21 * math.cos(ang), 0.21 * math.sin(ang), 0.23))
        gem.parent = crown

    # Royal Scepter leaning against throne
    scepter = make_cylinder("King_Scepter", 0.022, 0.028, 0.86, col, m_gold, segs=12)
    scepter.location = (0.42, 0.14, 0.14)
    scepter.rotation_euler = (0.18, -0.22, 0)
    scepter.parent = throne
    orb = make_sphere("Scepter_Orb", 0.085, col, m_ruby, offset=(0.24, 0.02, 0.96))
    orb.parent = throne

    place_on_planet(throne, 0.0, 0.02, R, sink=0.05, parent=root)
    add_surface_pebbles(col, root, R, [m_stone, m_gold], count=10, seed=325, scale_range=(0.05, 0.10))
    return col, root, R


# ===========================================================================
# 3. ASTEROID 326 — THE VAIN MAN (SPOTLIGHT STAGE, MIRROR, TOP HAT)
# ===========================================================================
def build_planet_vain():
    col = new_collection("Planet_326_Vain")
    root = make_group_empty("Vain_Root", col)
    R = 2.0

    m_marble = make_mat("Vain_Marble", "#D8CEE6", roughness=0.42, coat=0.4)
    m_stage = make_mat("Vain_Stage", "#8A4B76", roughness=0.55)
    m_gold = make_mat("Vain_RoseGold", "#F2B880", roughness=0.22, metallic=0.88)
    m_hat = make_mat("Vain_TopHat", "#251E30", roughness=0.52)
    m_ribbon = make_mat("Vain_Ribbon", "#E84A7F", roughness=0.45, emission_hex="#E84A7F", emission_strength=0.45)
    m_mirror = make_mat("Vain_Mirror", "#EBF8FF", roughness=0.04, metallic=0.95, emission_hex="#D6ECFF", emission_strength=0.65)
    m_bulb = make_mat("Vain_Bulb", "#FFF1B8", roughness=0.2, emission_hex="#FFE680", emission_strength=3.0)

    body = make_organic_planet("Vain_Body", R, col, m_marble, subdivisions=4, bump_amp=0.035, seed=326)
    body.parent = root

    # Theatrical Circular Stage at North Pole
    stage = make_group_empty("Vain_Stage", col, parent=root)
    tier1 = make_cylinder("Stage_Tier1", 0.82, 0.78, 0.14, col, m_stage, segs=32)
    tier1.parent = stage
    tier2 = make_cylinder("Stage_Tier2", 0.62, 0.58, 0.12, col, m_gold, segs=32, offset_z=0.18)
    tier2.parent = stage

    # Stage Rim Marquee Bulbs
    for i in range(12):
        ang = i * math.tau / 12.0
        bulb = make_sphere(f"Stage_Bulb_{i}", 0.04, col, m_bulb, segs=8, rings=6,
                           offset=(0.76 * math.cos(ang), 0.76 * math.sin(ang), 0.15))
        bulb.parent = stage

    # Giant Tilted Dapper Top Hat (his signature prop!)
    hat = make_group_empty("Vain_TopHat", col, parent=stage)
    hat.location = (0.05, 0.08, 0.25)
    hat.rotation_euler = (0.16, -0.22, 0.4)
    brim = make_cylinder("Hat_Brim", 0.44, 0.44, 0.04, col, m_hat, segs=28)
    brim.parent = hat
    crown = make_cylinder("Hat_Crown", 0.24, 0.29, 0.54, col, m_hat, segs=28, offset_z=0.30)
    crown.parent = hat
    ribbon = make_cylinder("Hat_Ribbon", 0.252, 0.262, 0.09, col, m_ribbon, segs=28, offset_z=0.09)
    ribbon.parent = hat

    place_on_planet(stage, 0.0, 0.02, R, sink=0.06, parent=root)

    # Ornate Full-Length Vanity Mirror behind the stage
    mirror = make_group_empty("Vain_Mirror", col, parent=root)
    frame = make_sphere("Mirror_Frame", 0.46, col, m_gold, segs=24, rings=14, scale=(0.85, 0.14, 1.35), offset=(0, 0, 0.65))
    frame.parent = mirror
    glass = make_sphere("Mirror_Glass", 0.39, col, m_mirror, segs=24, rings=14, scale=(0.82, 0.16, 1.30), offset=(0, 0.015, 0.65))
    glass.parent = mirror
    stand = make_cylinder("Mirror_Stand", 0.26, 0.08, 0.14, col, m_gold, segs=18)
    stand.parent = mirror
    place_on_planet(mirror, 2.5, 0.62, R, sink=0.05, spin=0.9, parent=root)

    # Floating Golden Star Pillars around equator
    for idx, th in enumerate([0.4, 1.8, 3.7, 5.1]):
        pillar = make_cylinder(f"Vain_Pillar_{idx}", 0.11, 0.09, 0.45, col, m_gold, segs=12)
        place_on_planet(pillar, th, 1.05, R, sink=0.06, parent=root)
        orb = make_sphere(f"Vain_Orb_{idx}", 0.085, col, m_bulb, segs=10, rings=8)
        place_on_planet(orb, th, 1.05, R + 0.44, sink=0.0, parent=root)

    return col, root, R


# ===========================================================================
# 4. ASTEROID 327 — THE TIPPLER (TAVERN TABLE, STOOL, EMERALD & AMBER BOTTLES)
# ===========================================================================
def build_planet_tippler():
    col = new_collection("Planet_327_Tippler")
    root = make_group_empty("Tippler_Root", col)
    R = 2.0

    m_cobble = make_mat("Tippler_Cobble", "#49566E", roughness=0.86)
    m_wood = make_mat("Tippler_Wood", "#6B4733", roughness=0.80)
    m_green_glass = make_mat("Bottle_Green", "#2E9E6B", roughness=0.10, alpha=0.58, transmission=0.72, emission_hex="#1D7A52", emission_strength=0.35)
    m_amber_glass = make_mat("Bottle_Amber", "#D98A36", roughness=0.12, alpha=0.62, transmission=0.70, emission_hex="#C97322", emission_strength=0.40)
    m_cork = make_mat("Bottle_Cork", "#C7A274", roughness=0.90)
    m_lantern = make_mat("Tippler_Lantern", "#FFD580", roughness=0.25, emission_hex="#FFB84D", emission_strength=2.6)

    body = make_organic_planet("Tippler_Body", R, col, m_cobble, subdivisions=4, bump_amp=0.06, seed=327)
    body.parent = root

    def make_bottle(bname, mat, scale=1.0, tipped=False):
        bg = make_group_empty(bname, col)
        b_body = make_cylinder(f"{bname}_B", 0.085 * scale, 0.082 * scale, 0.24 * scale, col, mat, segs=14)
        b_body.parent = bg
        shoulder = make_cylinder(f"{bname}_S", 0.082 * scale, 0.032 * scale, 0.09 * scale, col, mat, segs=14, offset_z=0.285 * scale)
        shoulder.parent = bg
        neck = make_cylinder(f"{bname}_N", 0.030 * scale, 0.032 * scale, 0.11 * scale, col, mat, segs=12, offset_z=0.38 * scale)
        neck.parent = bg
        cork = make_cylinder(f"{bname}_C", 0.026 * scale, 0.028 * scale, 0.04 * scale, col, m_cork, segs=10, offset_z=0.45 * scale)
        cork.parent = bg
        if tipped:
            for ch in bg.children:
                ch.rotation_euler = (math.pi * 0.48, 0, 0)
                ch.location = (0, 0, 0.08 * scale)
        return bg

    # Wooden Tavern Table at North Pole
    table = make_group_empty("Tippler_Table", col, parent=root)
    top = make_cylinder("Table_Top", 0.56, 0.56, 0.06, col, m_wood, segs=24, offset_z=0.44)
    top.parent = table
    post = make_cylinder("Table_Post", 0.08, 0.06, 0.44, col, m_wood, segs=14)
    post.parent = table
    base = make_cylinder("Table_Base", 0.30, 0.18, 0.06, col, m_wood, segs=18)
    base.parent = table

    # Bottles on the table + dim candle lantern
    for idx, (bx, by, sc, mat_b) in enumerate([
        (-0.22, 0.14, 0.85, m_green_glass),
        (-0.08, 0.24, 0.95, m_amber_glass),
        (0.18, 0.16, 0.80, m_green_glass),
        (0.24, -0.10, 0.90, m_amber_glass),
        (-0.18, -0.18, 0.78, m_green_glass),
    ]):
        btl = make_bottle(f"Table_Bottle_{idx}", mat_b, scale=sc)
        btl.parent = table
        btl.location = (bx, by, 0.47)

    candle = make_cylinder("Table_Candle", 0.045, 0.042, 0.14, col, m_cork, segs=12, offset_z=0.54)
    candle.parent = table
    flame = make_sphere("Table_Flame", 0.036, col, m_lantern, segs=10, rings=8, scale=(0.8, 0.8, 1.5), offset=(0, 0, 0.66))
    flame.parent = table

    place_on_planet(table, 0.0, 0.05, R, sink=0.04, parent=root)

    # Stool beside table
    stool = make_group_empty("Tippler_Stool", col, parent=root)
    s_top = make_cylinder("Stool_Top", 0.20, 0.20, 0.05, col, m_wood, segs=16, offset_z=0.30)
    s_top.parent = stool
    for a in range(3):
        ang = a * math.tau / 3.0
        leg = make_cylinder(f"Stool_Leg_{a}", 0.025, 0.025, 0.30, col, m_wood, segs=8)
        leg.location = (0.11 * math.cos(ang), 0.11 * math.sin(ang), 0)
        leg.parent = stool
    place_on_planet(stool, 0.7, 0.50, R, sink=0.04, parent=root)

    # Clusters of full & empty bottles scattered across the whole planet!
    rng = random.Random(327)
    for i in range(22):
        th = rng.uniform(0, math.tau)
        ph = rng.uniform(0.55, 2.35)
        sc = rng.uniform(0.75, 1.15)
        tipped = (i % 3 == 0)
        mat_b = m_green_glass if i % 2 == 0 else m_amber_glass
        btl = make_bottle(f"Planet_Bottle_{i}", mat_b, scale=sc, tipped=tipped)
        place_on_planet(btl, th, ph, R, sink=0.03, spin=rng.uniform(0, 6.28), parent=root)

    return col, root, R


# ===========================================================================
# 5. ASTEROID 328 — THE BUSINESSMAN (COUNTING DESK, LEDGERS, CAPTURED STARS)
# ===========================================================================
def build_planet_businessman():
    col = new_collection("Planet_328_Businessman")
    root = make_group_empty("Businessman_Root", col)
    R = 2.2

    m_slate = make_mat("Biz_Slate", "#2D3347", roughness=0.72)
    m_wood = make_mat("Biz_Mahogany", "#63382A", roughness=0.58)
    m_brass = make_mat("Biz_Brass", "#E5B44B", roughness=0.24, metallic=0.90)
    m_paper = make_mat("Biz_Paper", "#F5EAD4", roughness=0.85)
    m_leather = make_mat("Biz_Leather", "#3D5E4C", roughness=0.74)
    m_star = make_mat("Biz_StarGold", "#FFE270", roughness=0.18, metallic=0.4, emission_hex="#FFD24C", emission_strength=3.4)
    m_glass = make_mat("Biz_JarGlass", "#EBF7FF", roughness=0.06, alpha=0.25, transmission=0.84)

    body = make_organic_planet("Biz_Body", R, col, m_slate, subdivisions=4, bump_amp=0.045, seed=328)
    body.parent = root

    # Brass Latitude/Longitude Counting Rings wrapping the planet
    eq_ring = make_torus("Biz_EqRing", R + 0.04, 0.035, col, m_brass, major_segs=40, minor_segs=8)
    eq_ring.parent = root

    # Counting Desk at North Pole
    desk = make_group_empty("Biz_Desk", col, parent=root)
    d_top = make_box("Desk_Top", (0.96, 0.60, 0.07), col, m_wood, offset_z=0.50, bevel=0.015)
    d_top.parent = desk
    for sx in (-0.36, 0.36):
        ped = make_box(f"Desk_Ped_{sx}", (0.22, 0.52, 0.48), col, m_wood, offset_z=0.24, bevel=0.015)
        ped.location = (sx, 0, 0)
        ped.parent = desk

    # Tall Stacks of Leather Ledgers
    for idx, (lx, ly, h_stack, rot) in enumerate([
        (-0.34, 0.08, 4, 0.12), (-0.18, -0.14, 3, -0.25), (0.34, 0.12, 5, 0.08)
    ]):
        for b in range(h_stack):
            bk = make_box(f"Ledger_{idx}_{b}", (0.20, 0.26, 0.055), col, m_leather if b % 2 == 0 else m_wood,
                          offset_z=0.56 + b * 0.058, bevel=0.008)
            bk.location = (lx + (b % 2) * 0.012, ly, 0)
            bk.rotation_euler = (0, 0, rot + b * 0.07)
            bk.parent = desk

    # Open Ledger Sheet in center
    sheet = make_box("Open_Ledger", (0.34, 0.24, 0.02), col, m_paper, offset_z=0.545, bevel=0.004)
    sheet.parent = desk

    # Vintage Green Banker's Lamp
    lamp_base = make_cylinder("Lamp_Base", 0.09, 0.06, 0.04, col, m_brass, segs=14, offset_z=0.55)
    lamp_base.location = (0.04, 0.20, 0)
    lamp_base.parent = desk
    lamp_stem = make_cylinder("Lamp_Stem", 0.018, 0.016, 0.28, col, m_brass, segs=10, offset_z=0.69)
    lamp_stem.location = (0.04, 0.20, 0)
    lamp_stem.parent = desk
    lamp_shade = make_box("Lamp_Shade", (0.22, 0.11, 0.08), col, m_leather, offset_z=0.84, bevel=0.02)
    lamp_shade.location = (0.04, 0.18, 0)
    lamp_shade.parent = desk
    lamp_glow = make_sphere("Lamp_Glow", 0.05, col, m_star, offset=(0.04, 0.18, 0.80))
    lamp_glow.parent = desk

    place_on_planet(desk, 0.0, 0.04, R, sink=0.06, parent=root)

    # Glass Jar of Captured Glowing Stars!
    jar = make_group_empty("Biz_StarJar", col, parent=root)
    jar_base = make_cylinder("Jar_Base", 0.24, 0.24, 0.05, col, m_brass, segs=20)
    jar_base.parent = jar
    jar_glass = make_cylinder("Jar_Glass", 0.23, 0.21, 0.46, col, m_glass, segs=22, offset_z=0.28)
    jar_glass.parent = jar
    jar_lid = make_cylinder("Jar_Lid", 0.22, 0.22, 0.05, col, m_brass, segs=20, offset_z=0.53)
    jar_lid.parent = jar
    for s_i, (sx, sy, sz) in enumerate([
        (0.0, 0.0, 0.24), (0.08, 0.05, 0.34), (-0.07, 0.06, 0.18),
        (0.05, -0.08, 0.38), (-0.06, -0.05, 0.30)
    ]):
        st = make_sphere(f"Captured_Star_{s_i}", 0.048, col, m_star, segs=8, rings=6, offset=(sx, sy, sz))
        st.parent = jar
    place_on_planet(jar, 2.2, 0.68, R, sink=0.04, parent=root)

    # Golden Star Coins & Tiny Star Orbs around the planet
    rng = random.Random(328)
    for i in range(14):
        th = rng.uniform(0, math.tau)
        ph = rng.uniform(0.75, 2.4)
        coin = make_cylinder(f"Star_Coin_{i}", 0.10, 0.10, 0.035, col, m_brass, segs=14)
        place_on_planet(coin, th, ph, R, sink=0.01, parent=root)
        if i % 2 == 0:
            glow_orb = make_sphere(f"Star_Bit_{i}", 0.055, col, m_star, segs=8, rings=6)
            place_on_planet(glow_orb, th, ph, R + 0.12, sink=0.0, parent=root)

    return col, root, R


# ===========================================================================
# 6. ASTEROID 329 — THE LAMPLIGHTER (TINIEST PLANET, PARISIAN STREETLAMP)
# ===========================================================================
def build_planet_lamplighter():
    col = new_collection("Planet_329_Lamplighter")
    root = make_group_empty("Lamplighter_Root", col)
    R = 1.45  # Canonically the tiniest planet!

    m_stone = make_mat("Lamp_Stone", "#6B7482", roughness=0.86)
    m_moss = make_mat("Lamp_Moss", "#6B8F6A", roughness=0.88)
    m_iron = make_mat("Lamp_Iron", "#242A33", roughness=0.40, metallic=0.82)
    m_brass = make_mat("Lamp_Brass", "#D9A84E", roughness=0.28, metallic=0.85)
    m_flame = make_mat("Lamp_LanternGlow", "#FFE082", roughness=0.15, emission_hex="#FFB732", emission_strength=4.2)
    m_wood = make_mat("Ladder_Wood", "#8F6242", roughness=0.80)

    body = make_organic_planet("Lamplighter_Body", R, col, m_stone, subdivisions=4, bump_amp=0.055, seed=329)
    body.parent = root

    # Tall Vintage Parisian Streetlamp at North Pole
    lamp = make_group_empty("Parisian_Streetlamp", col, parent=root)
    plinth = make_cylinder("Lamp_Plinth", 0.24, 0.16, 0.24, col, m_iron, segs=14)
    plinth.parent = lamp
    collar = make_torus("Lamp_Collar", 0.16, 0.035, col, m_brass, major_segs=18, minor_segs=8, offset=(0, 0, 0.24))
    collar.parent = lamp
    pole = make_cylinder("Lamp_Pole", 0.068, 0.044, 1.48, col, m_iron, segs=14, offset_z=0.98)
    pole.parent = lamp
    crossbar = make_cylinder("Lamp_Crossbar", 0.022, 0.022, 0.42, col, m_iron, segs=10, offset_z=0)
    crossbar.location = (0, 0, 1.46)
    crossbar.rotation_euler = (0, math.pi * 0.5, 0)
    crossbar.parent = lamp

    # Lantern Housing + Glowing Core
    l_base = make_cylinder("Lantern_Base", 0.12, 0.17, 0.08, col, m_iron, segs=6, offset_z=1.74)
    l_base.parent = lamp
    l_core = make_cylinder("Lantern_GlowCore", 0.13, 0.17, 0.34, col, m_flame, segs=6, offset_z=1.95)
    l_core.parent = lamp
    l_cap = make_cylinder("Lantern_Cap", 0.23, 0.03, 0.20, col, m_iron, segs=6, offset_z=2.22)
    l_cap.parent = lamp
    l_finial = make_sphere("Lantern_Finial", 0.045, col, m_brass, segs=10, rings=8, offset=(0, 0, 2.34))
    l_finial.parent = lamp

    # Leaning Wooden Ladder against the lamp post
    ladder = make_group_empty("Lamp_Ladder", col, parent=lamp)
    ladder.location = (0.28, 0, 0.0)
    ladder.rotation_euler = (0, -0.22, 0)
    for ry in (-0.10, 0.10):
        rail = make_cylinder(f"Ladder_Rail_{ry}", 0.018, 0.018, 1.28, col, m_wood, segs=8)
        rail.location = (0, ry, 0)
        rail.parent = ladder
    for r_i in range(6):
        rung = make_cylinder(f"Ladder_Rung_{r_i}", 0.012, 0.012, 0.20, col, m_wood, segs=8, offset_z=0)
        rung.location = (0, 0, 0.18 + r_i * 0.19)
        rung.rotation_euler = (math.pi * 0.5, 0, 0)
        rung.parent = ladder

    place_on_planet(lamp, 0.0, 0.02, R, sink=0.05, parent=root)

    add_grass_tufts(col, root, R, m_moss, [(1.1, 0.85, 0.8), (3.4, 1.2, 0.75), (5.0, 1.5, 0.85)])
    add_surface_pebbles(col, root, R, [m_stone, m_iron], count=12, seed=329, scale_range=(0.04, 0.09))
    return col, root, R


# ===========================================================================
# 7. ASTEROID 330 — THE GEOGRAPHER (LARGEST ASTEROID, ATLAS, ARMILLARY, TELESCOPE)
# ===========================================================================
def build_planet_geographer():
    col = new_collection("Planet_330_Geographer")
    root = make_group_empty("Geographer_Root", col)
    R = 2.9  # Canonically the largest asteroid!

    m_parchment = make_mat("Geo_Parchment", "#D9C7A3", roughness=0.84)
    m_sage = make_mat("Geo_Sage", "#6E8C75", roughness=0.82)
    m_walnut = make_mat("Geo_Walnut", "#5C3D2E", roughness=0.68)
    m_brass = make_mat("Geo_Brass", "#E0B253", roughness=0.24, metallic=0.88)
    m_paper = make_mat("Geo_Paper", "#F7EEDB", roughness=0.86)
    m_ink_blue = make_mat("Geo_OceanBlue", "#3B6E8C", roughness=0.55)
    m_candle = make_mat("Geo_CandleGlow", "#FFE099", roughness=0.2, emission_hex="#FFB84D", emission_strength=3.0)

    craters = [(1.2, 1.4, 0.28, 0.08), (3.8, 1.8, 0.32, 0.09)]
    body = make_organic_planet("Geo_Body", R, col, m_parchment, subdivisions=4, bump_amp=0.06, crater_specs=craters, seed=330)
    body.parent = root

    # Raised cartographer's relief patches (tiny stylized mountains & seas drawn on the planet)
    for idx, (th, ph, sc) in enumerate([(1.9, 0.9, 0.85), (4.6, 1.15, 1.0), (0.3, 1.85, 0.9)]):
        mtn = make_cylinder(f"Geo_Mountain_{idx}", 0.32 * sc, 0.02, 0.42 * sc, col, m_sage, segs=7)
        place_on_planet(mtn, th, ph, R, sink=0.08, parent=root)

    # Grand Study Desk + Giant Open Antique Atlas at North Pole
    study = make_group_empty("Geo_Study", col, parent=root)
    desk_top = make_box("Geo_DeskTop", (1.28, 0.84, 0.08), col, m_walnut, offset_z=0.56, bevel=0.02)
    desk_top.parent = study
    for lx in (-0.52, 0.52):
        for ly in (-0.32, 0.32):
            leg = make_cylinder(f"Geo_Leg_{lx}_{ly}", 0.045, 0.038, 0.56, col, m_walnut, segs=10)
            leg.location = (lx, ly, 0)
            leg.parent = study

    # Giant Open Atlas Book (V-shaped open pages)
    for side in (-1, 1):
        cover = make_box(f"Atlas_Cover_{side}", (0.44, 0.56, 0.04), col, m_walnut, offset_z=0.62, bevel=0.008)
        cover.location = (side * 0.23, 0, 0)
        cover.rotation_euler = (0, side * 0.12, 0)
        cover.parent = study
        page = make_box(f"Atlas_Page_{side}", (0.40, 0.50, 0.045), col, m_paper, offset_z=0.65, bevel=0.006)
        page.location = (side * 0.21, 0, 0)
        page.rotation_euler = (0, side * 0.14, 0)
        page.parent = study

    # Brass Candle on Desk
    c_holder = make_cylinder("Geo_CandleHolder", 0.08, 0.04, 0.06, col, m_brass, segs=14, offset_z=0.63)
    c_holder.location = (-0.48, 0.26, 0)
    c_holder.parent = study
    c_wax = make_cylinder("Geo_CandleWax", 0.032, 0.030, 0.16, col, m_paper, segs=12, offset_z=0.74)
    c_wax.location = (-0.48, 0.26, 0)
    c_wax.parent = study
    c_flame = make_sphere("Geo_CandleFlame", 0.038, col, m_candle, offset=(-0.48, 0.26, 0.86), scale=(0.8, 0.8, 1.5))
    c_flame.parent = study

    place_on_planet(study, 0.0, 0.05, R, sink=0.08, parent=root)

    # Brass Armillary Sphere / Antique Globe beside desk
    globe = make_group_empty("Geo_Armillary", col, parent=root)
    g_base = make_cylinder("Arm_Base", 0.24, 0.12, 0.18, col, m_walnut, segs=16)
    g_base.parent = globe
    g_stem = make_cylinder("Arm_Stem", 0.04, 0.035, 0.28, col, m_brass, segs=12, offset_z=0.30)
    g_stem.parent = globe
    g_core = make_sphere("Arm_Core", 0.24, col, m_ink_blue, segs=18, rings=12, offset=(0, 0, 0.68))
    g_core.parent = globe
    for idx, rot in enumerate([(0, 0, 0), (math.pi * 0.5, 0, 0), (math.pi * 0.3, math.pi * 0.35, 0)]):
        ring = make_torus(f"Arm_Ring_{idx}", 0.34 + idx * 0.035, 0.02, col, m_brass, major_segs=28, minor_segs=8, offset=(0, 0, 0.68))
        ring.rotation_euler = rot
        ring.parent = globe
    place_on_planet(globe, 1.35, 0.58, R, sink=0.05, parent=root)

    # Brass Telescope on Tripod
    scope = make_group_empty("Geo_Telescope", col, parent=root)
    for t_i in range(3):
        ang = t_i * math.tau / 3.0
        leg = make_cylinder(f"Scope_Leg_{t_i}", 0.025, 0.018, 0.64, col, m_walnut, segs=8)
        leg.location = (0.14 * math.cos(ang), 0.14 * math.sin(ang), 0)
        leg.rotation_euler = (math.sin(ang) * 0.24, -math.cos(ang) * 0.24, 0)
        leg.parent = scope
    tube = make_cylinder("Scope_Tube", 0.05, 0.095, 0.72, col, m_brass, segs=16, offset_z=0)
    tube.location = (0, 0, 0.66)
    tube.rotation_euler = (0, 0.95, 0.3)
    tube.parent = scope
    place_on_planet(scope, 4.1, 0.62, R, sink=0.05, spin=0.5, parent=root)

    # Rolled Parchment Scrolls
    for idx, (th, ph) in enumerate([(2.7, 0.82), (5.3, 0.78), (3.1, 1.35)]):
        scroll = make_cylinder(f"Geo_Scroll_{idx}", 0.065, 0.065, 0.38, col, m_paper, segs=12, offset_z=0.07)
        scroll.rotation_euler = (math.pi * 0.5, 0, 0)
        place_on_planet(scroll, th, ph, R, sink=0.02, spin=idx * 1.1, parent=root)

    return col, root, R


# ===========================================================================
# 8. EARTH — SAHARA DESERT, THE FOX, CRASHED BIPLANE, DESERT WELL & WHEAT
# ===========================================================================
def build_planet_earth():
    col = new_collection("Planet_Earth")
    root = make_group_empty("Earth_Root", col)
    R = 3.2

    m_sand = make_mat("Earth_SaharaSand", "#E5BC73", roughness=0.86)
    m_ocean = make_mat("Earth_Ocean", "#4287B0", roughness=0.28, coat=0.5)
    m_fox_orange = make_mat("Fox_Orange", "#E06D32", roughness=0.78)
    m_fox_cream = make_mat("Fox_Cream", "#FFF2DF", roughness=0.82)
    m_fox_dark = make_mat("Fox_Dark", "#2A201E", roughness=0.55)
    m_plane_red = make_mat("Biplane_Red", "#C73E3A", roughness=0.45)
    m_plane_cream = make_mat("Biplane_Cream", "#F0DEC0", roughness=0.65)
    m_metal = make_mat("Biplane_Metal", "#8D96A3", roughness=0.30, metallic=0.85)
    m_well_stone = make_mat("Well_Stone", "#A89B8B", roughness=0.90)
    m_wood = make_mat("Well_Wood", "#7A5238", roughness=0.82)
    m_wheat = make_mat("Golden_Wheat", "#F2C14E", roughness=0.72, emission_hex="#E5A830", emission_strength=0.35)
    m_cloud = make_mat("Earth_Cloud", "#FFFFFF", roughness=0.92, alpha=0.85)

    # Golden Sahara Sand Planet (recess lower hemisphere slightly so ocean coastline is smooth)
    body = make_organic_planet("Earth_Body", R, col, m_sand, subdivisions=5, bump_amp=0.08, seed=1943)
    for v in body.data.vertices:
        n = v.co.normalized()
        if n.z < -0.12:
            # Smoothly dip into ocean basin
            dip = min(0.18, (-n.z - 0.12) * 0.45)
            v.co = n * (v.co.length - dip)
    body.data.update()
    body.parent = root

    # Serene Blue Ocean Sphere at smooth sea level
    ocean = make_sphere("Earth_OceanPatch", R - 0.035, col, m_ocean, segs=36, rings=24)
    ocean.parent = root

    # --- THE LITTLE FOX (Hero Character near North Pole!) ---
    fox = make_group_empty("Earth_LittleFox", col, parent=root)
    # Sitting body
    f_body = make_sphere("Fox_Body", 0.22, col, m_fox_orange, segs=16, rings=12, scale=(0.88, 1.05, 1.25), offset=(0, 0, 0.26))
    f_body.parent = fox
    f_chest = make_sphere("Fox_Chest", 0.16, col, m_fox_cream, segs=14, rings=10, scale=(0.78, 0.65, 1.0), offset=(0, 0.13, 0.28))
    f_chest.parent = fox
    # Head + pointed snout
    f_head = make_sphere("Fox_Head", 0.19, col, m_fox_orange, segs=16, rings=12, scale=(1.05, 1.0, 0.92), offset=(0, 0.06, 0.56))
    f_head.parent = fox
    f_snout = make_cylinder("Fox_Snout", 0.09, 0.025, 0.18, col, m_fox_orange, segs=12, offset_z=0)
    f_snout.location = (0, 0.23, 0.52)
    f_snout.rotation_euler = (-math.pi * 0.45, 0, 0)
    f_snout.parent = fox
    f_nose = make_sphere("Fox_Nose", 0.026, col, m_fox_dark, offset=(0, 0.32, 0.51))
    f_nose.parent = fox
    # Eyes
    for sx in (-0.075, 0.075):
        eye = make_sphere(f"Fox_Eye_{sx}", 0.024, col, m_fox_dark, offset=(sx, 0.21, 0.59))
        eye.parent = fox
    # Big charming desert-fox (fennec-inspired) ears!
    for sx in (-0.11, 0.11):
        ear = make_cylinder(f"Fox_Ear_{sx}", 0.075, 0.012, 0.24, col, m_fox_orange, segs=10)
        ear.location = (sx, 0.03, 0.68)
        ear.rotation_euler = (-0.12, -sx * 2.4, 0)
        ear.parent = fox
        ear_in = make_cylinder(f"Fox_EarIn_{sx}", 0.048, 0.008, 0.18, col, m_fox_cream, segs=8)
        ear_in.location = (sx * 1.02, 0.055, 0.69)
        ear_in.rotation_euler = (-0.12, -sx * 2.4, 0)
        ear_in.parent = fox
    # Front paws
    for sx in (-0.08, 0.08):
        paw = make_cylinder(f"Fox_Paw_{sx}", 0.042, 0.036, 0.22, col, m_fox_dark, segs=10)
        paw.location = (sx, 0.15, 0.0)
        paw.parent = fox
    # Fluffy curved tail with white tip
    t1 = make_sphere("Fox_Tail1", 0.12, col, m_fox_orange, scale=(0.85, 1.55, 0.9), offset=(0.14, -0.18, 0.14))
    t1.rotation_euler = (0.3, 0, 0.5)
    t1.parent = fox
    t2 = make_sphere("Fox_TailTip", 0.095, col, m_fox_cream, scale=(0.8, 1.35, 0.85), offset=(0.24, -0.04, 0.17))
    t2.rotation_euler = (0.2, 0, 1.1)
    t2.parent = fox

    place_on_planet(fox, 0.4, 0.28, R, sink=0.05, spin=-0.4, parent=root)

    # --- GOLDEN WHEAT FIELD (Reminding the Fox of the Little Prince's golden hair!) ---
    wheat_group = make_group_empty("Earth_WheatField", col, parent=root)
    rng_w = random.Random(77)
    for i in range(28):
        wx = rng_w.uniform(-0.52, 0.52)
        wy = rng_w.uniform(-0.42, 0.42)
        h = rng_w.uniform(0.32, 0.52)
        stalk = make_cylinder(f"Wheat_Stalk_{i}", 0.016, 0.008, h, col, m_wheat, segs=6)
        stalk.location = (wx, wy, 0)
        stalk.rotation_euler = (rng_w.uniform(-0.18, 0.18), rng_w.uniform(-0.18, 0.18), 0)
        stalk.parent = wheat_group
        head = make_sphere(f"Wheat_Head_{i}", 0.036, col, m_wheat, segs=8, rings=6, scale=(0.7, 0.7, 2.2), offset=(wx, wy, h + 0.04))
        head.parent = wheat_group
    place_on_planet(wheat_group, 5.5, 0.42, R, sink=0.06, parent=root)

    # --- CRASHED VINTAGE BIPLANE (The Pilot's Plane in the Sahara) ---
    plane = make_group_empty("Earth_Biplane", col, parent=root)
    fuselage = make_cylinder("Plane_Fuselage", 0.14, 0.055, 1.05, col, m_plane_red, segs=14, offset_z=0)
    fuselage.location = (0, 0, 0.22)
    fuselage.rotation_euler = (math.pi * 0.5, 0, 0)
    fuselage.parent = plane
    nose = make_cylinder("Plane_Nose", 0.135, 0.11, 0.16, col, m_metal, segs=14, offset_z=0)
    nose.location = (0, -0.58, 0.22)
    nose.rotation_euler = (math.pi * 0.5, 0, 0)
    nose.parent = plane
    # Propeller
    for p_rot in (0.3, 0.3 + math.pi * 0.5):
        blade = make_box(f"Plane_Prop_{p_rot:.1f}", (0.44, 0.025, 0.055), col, m_wood, offset_z=0, bevel=0.008)
        blade.location = (0, -0.68, 0.22)
        blade.rotation_euler = (0, p_rot, 0)
        blade.parent = plane
    # Upper & Lower Biplane Wings
    for wz, w_name in [(0.16, "Wing_Low"), (0.44, "Wing_High")]:
        wing = make_box(w_name, (1.26, 0.26, 0.035), col, m_plane_cream, offset_z=wz, bevel=0.01)
        wing.location = (0, -0.22, 0)
        wing.parent = plane
    # Wing struts
    for sx in (-0.42, 0.42):
        strut = make_cylinder(f"Plane_Strut_{sx}", 0.014, 0.014, 0.28, col, m_wood, segs=6, offset_z=0.30)
        strut.location = (sx, -0.22, 0)
        strut.parent = plane
    # Tail fin
    tail_v = make_box("Plane_TailV", (0.03, 0.22, 0.24), col, m_plane_red, offset_z=0.32, bevel=0.006)
    tail_v.location = (0, 0.42, 0)
    tail_v.parent = plane
    tail_h = make_box("Plane_TailH", (0.44, 0.16, 0.025), col, m_plane_cream, offset_z=0.26, bevel=0.006)
    tail_h.location = (0, 0.42, 0)
    tail_h.parent = plane
    # Slightly tilted nose-down in the sand!
    place_on_planet(plane, 2.2, 0.65, R, sink=0.08, spin=0.8, parent=root)

    # --- STONE DESERT WELL ("What makes the desert beautiful is that somewhere it hides a well") ---
    well = make_group_empty("Earth_DesertWell", col, parent=root)
    w_wall = make_cylinder("Well_Wall", 0.34, 0.32, 0.34, col, m_well_stone, segs=18)
    w_wall.parent = well
    w_water = make_cylinder("Well_Water", 0.26, 0.26, 0.04, col, m_ocean, segs=16, offset_z=0.22)
    w_water.parent = well
    for sx in (-0.28, 0.28):
        post = make_cylinder(f"Well_Post_{sx}", 0.032, 0.028, 0.56, col, m_wood, segs=8, offset_z=0.56)
        post.location = (sx, 0, 0)
        post.parent = well
    cross = make_cylinder("Well_Cross", 0.026, 0.026, 0.64, col, m_wood, segs=10, offset_z=0)
    cross.location = (0, 0, 0.78)
    cross.rotation_euler = (0, math.pi * 0.5, 0)
    cross.parent = well
    bucket = make_cylinder("Well_Bucket", 0.07, 0.09, 0.13, col, m_wood, segs=12, offset_z=0.52)
    bucket.parent = well
    place_on_planet(well, 3.85, 0.58, R, sink=0.06, parent=root)

    # Floating Soft Stylized Clouds orbiting slightly above Earth
    for idx, (th, ph, sc) in enumerate([(0.9, 1.1, 1.0), (3.1, 1.35, 0.85), (5.0, 1.25, 0.95)]):
        cloud = make_group_empty(f"Earth_Cloud_{idx}", col, parent=root)
        for cx, cy, cr in [(-0.18, 0, 0.16), (0.0, 0.04, 0.22), (0.20, -0.02, 0.15)]:
            puff = make_sphere(f"CloudPuff_{idx}_{cx}", cr * sc, col, m_cloud, segs=10, rings=8,
                               scale=(1.2, 0.9, 0.65), offset=(cx * sc, cy * sc, 0))
            puff.parent = cloud
        place_on_planet(cloud, th, ph, R + 0.58, sink=0.0, parent=root)

    return col, root, R


# ===========================================================================
# 9. PLANET OF 5,000 ROSES (ROSE GARDEN ARCHWAY, FOUNTAIN, BENCH & BUSHES)
# ===========================================================================
def build_planet_roses5000():
    col = new_collection("Planet_5000_Roses")
    root = make_group_empty("Roses5000_Root", col)
    R = 2.8

    m_meadow = make_mat("RoseGarden_Meadow", "#3E6B48", roughness=0.86)
    m_marble = make_mat("RoseGarden_Marble", "#F2ECE1", roughness=0.52)
    m_iron = make_mat("RoseGarden_WhiteIron", "#F5F2EB", roughness=0.35, metallic=0.25)
    m_gold = make_mat("RoseGarden_Gold", "#F0C869", roughness=0.25, metallic=0.85, emission_hex="#E5B24C", emission_strength=0.4)
    m_water = make_mat("RoseGarden_Water", "#63C5DA", roughness=0.14, emission_hex="#4BB2C9", emission_strength=0.5)
    m_bush = make_mat("RoseGarden_Bush", "#2E5E3A", roughness=0.84)
    m_rose_red = make_mat("RoseGarden_Red", "#E8385C", roughness=0.40, emission_hex="#D9254A", emission_strength=0.65)
    m_rose_pink = make_mat("RoseGarden_Pink", "#FF7CA0", roughness=0.40, emission_hex="#FF5C8A", emission_strength=0.75)
    m_lantern = make_mat("RoseGarden_Lantern", "#FFF0B3", roughness=0.2, emission_hex="#FFD970", emission_strength=3.2)

    body = make_organic_planet("Roses5000_Body", R, col, m_meadow, subdivisions=4, bump_amp=0.055, seed=5000)
    body.parent = root

    # Romantic Wrought-Iron Rose Archway at North Pole
    arch_group = make_group_empty("Rose_Archway", col, parent=root)
    for side in (-1, 1):
        pillar = make_cylinder(f"Arch_Pillar_{side}", 0.055, 0.045, 0.92, col, m_iron, segs=12)
        pillar.location = (side * 0.56, 0, 0)
        pillar.parent = arch_group
        plinth = make_box(f"Arch_Plinth_{side}", (0.18, 0.18, 0.14), col, m_marble, offset_z=0.07, bevel=0.015)
        plinth.location = (side * 0.56, 0, 0)
        plinth.parent = arch_group

    # Curved top arch built from smooth arc segments + climbing roses
    arch_segs = 14
    for i in range(arch_segs + 1):
        a = (i / arch_segs) * math.pi
        ax = 0.56 * math.cos(a)
        az = 0.92 + 0.54 * math.sin(a)
        seg = make_sphere(f"Arch_Seg_{i}", 0.048, col, m_iron, segs=10, rings=8, offset=(ax, 0, az))
        seg.parent = arch_group
        if i % 2 == 0:
            r_mat = m_rose_red if i % 4 == 0 else m_rose_pink
            blossom = make_sphere(f"Arch_Rose_{i}", 0.082, col, r_mat, segs=10, rings=8, offset=(ax, 0.06, az + 0.04))
            blossom.parent = arch_group
            blossom2 = make_sphere(f"Arch_RoseB_{i}", 0.075, col, m_rose_pink if r_mat == m_rose_red else m_rose_red, segs=10, rings=8, offset=(ax, -0.06, az + 0.02))
            blossom2.parent = arch_group

    # Hanging golden fairy lantern at arch apex
    lantern = make_sphere("Arch_Lantern", 0.075, col, m_lantern, segs=12, rings=8, offset=(0, 0, 1.32))
    lantern.parent = arch_group
    place_on_planet(arch_group, 0.0, 0.04, R, sink=0.05, parent=root)

    # Marble Garden Fountain nearby
    fountain = make_group_empty("Rose_Fountain", col, parent=root)
    basin = make_cylinder("Fountain_Basin", 0.44, 0.48, 0.18, col, m_marble, segs=24)
    basin.parent = fountain
    water = make_cylinder("Fountain_Water", 0.40, 0.40, 0.04, col, m_water, segs=22, offset_z=0.15)
    water.parent = fountain
    pedestal = make_cylinder("Fountain_Pedestal", 0.12, 0.09, 0.42, col, m_marble, segs=16, offset_z=0.32)
    pedestal.parent = fountain
    top_bowl = make_cylinder("Fountain_TopBowl", 0.10, 0.24, 0.12, col, m_marble, segs=20, offset_z=0.54)
    top_bowl.parent = fountain
    finial = make_sphere("Fountain_Finial", 0.065, col, m_gold, segs=12, rings=8, offset=(0, 0, 0.66))
    finial.parent = fountain
    place_on_planet(fountain, 2.8, 0.56, R, sink=0.05, parent=root)

    # Garden Bench
    bench = make_group_empty("Rose_Bench", col, parent=root)
    b_seat = make_box("Bench_Seat", (0.58, 0.22, 0.045), col, m_marble, offset_z=0.22, bevel=0.01)
    b_seat.parent = bench
    b_back = make_box("Bench_Back", (0.58, 0.04, 0.24), col, m_iron, offset_z=0.36, bevel=0.008)
    b_back.location = (0, -0.09, 0)
    b_back.parent = bench
    for sx in (-0.24, 0.24):
        leg = make_box(f"Bench_Leg_{sx}", (0.05, 0.20, 0.22), col, m_iron, offset_z=0.11, bevel=0.008)
        leg.location = (sx, 0, 0)
        leg.parent = bench
    place_on_planet(bench, 4.9, 0.54, R, sink=0.04, spin=0.4, parent=root)

    # Stepping Stone Garden Path
    for idx in range(10):
        th = 0.6 + idx * 0.22
        ph = 0.25 + idx * 0.04
        stone = make_cylinder(f"Garden_Stone_{idx}", 0.13, 0.12, 0.04, col, m_marble, segs=10)
        place_on_planet(stone, th, ph, R, sink=0.01, parent=root)

    # Hero Rose Bushes around the garden (complemented by 5,000 GPU-instanced roses in Three.js!)
    rng_r = random.Random(5000)
    for i in range(26):
        th = rng_r.uniform(0, math.tau)
        ph = rng_r.uniform(0.45, 2.55)
        bush = make_group_empty(f"Hero_RoseBush_{i}", col, parent=root)
        foliage = make_sphere(f"Bush_Leaf_{i}", rng_r.uniform(0.14, 0.22), col, m_bush, segs=10, rings=8, scale=(1.2, 1.1, 0.72), offset=(0, 0, 0.08))
        foliage.parent = bush
        for k in range(3):
            a = k * 2.1 + i
            rmat = m_rose_red if (i + k) % 2 == 0 else m_rose_pink
            blm = make_sphere(f"Bush_Rose_{i}_{k}", 0.068, col, rmat, segs=8, rings=6,
                              offset=(math.cos(a) * 0.10, math.sin(a) * 0.10, 0.17))
            blm.parent = bush
        place_on_planet(bush, th, ph, R, sink=0.04, parent=root)

    return col, root, R


# ===========================================================================
# 10. THE LITTLE PRINCE CHARACTER (STYLIZED FIGURINE, ORIGIN AT FEET)
# ===========================================================================
def build_little_prince():
    col = new_collection("Char_LittlePrince")
    root = make_group_empty("LittlePrince_Root", col)

    m_skin = make_mat("LP_Skin", "#FFE0C2", roughness=0.68)
    m_hair = make_mat("LP_GoldHair", "#F7C948", roughness=0.55, emission_hex="#E6A922", emission_strength=0.22)
    m_coat = make_mat("LP_EmeraldCoat", "#2E7D5B", roughness=0.72)
    m_scarf = make_mat("LP_GoldScarf", "#FFD24C", roughness=0.58, emission_hex="#FFB82E", emission_strength=0.45)
    m_pants = make_mat("LP_Pants", "#F2EAD8", roughness=0.78)
    m_boots = make_mat("LP_Boots", "#4A3228", roughness=0.62)
    m_button = make_mat("LP_Buttons", "#F7D36A", roughness=0.25, metallic=0.85)
    m_eye = make_mat("LP_Eyes", "#22242E", roughness=0.25)

    # Boots & Legs
    for sx in (-0.075, 0.075):
        boot = make_cylinder(f"LP_Boot_{sx}", 0.048, 0.042, 0.14, col, m_boots, segs=12)
        boot.location = (sx, 0, 0)
        boot.parent = root
        leg = make_cylinder(f"LP_Leg_{sx}", 0.042, 0.048, 0.18, col, m_pants, segs=12, offset_z=0.21)
        leg.location = (sx, 0, 0)
        leg.parent = root

    # Iconic flared Emerald Coat
    coat = make_cylinder("LP_Coat", 0.21, 0.125, 0.42, col, m_coat, segs=18, offset_z=0.45)
    coat.parent = root
    # Gold coat buttons
    for bz in (0.42, 0.51, 0.60):
        btn = make_sphere(f"LP_Btn_{bz}", 0.018, col, m_button, segs=8, rings=6, offset=(0, 0.155, bz))
        btn.parent = root

    # Arms
    for sx in (-1, 1):
        arm = make_cylinder(f"LP_Arm_{sx}", 0.038, 0.042, 0.28, col, m_coat, segs=10, offset_z=0)
        arm.location = (sx * 0.16, 0, 0.52)
        arm.rotation_euler = (0, sx * 0.34, 0)
        arm.parent = root
        hand = make_sphere(f"LP_Hand_{sx}", 0.038, col, m_skin, segs=10, rings=8, offset=(sx * 0.21, 0, 0.39))
        hand.parent = root

    # Head
    head = make_sphere("LP_Head", 0.175, col, m_skin, segs=20, rings=14, offset=(0, 0, 0.84))
    head.parent = root
    for sx in (-0.058, 0.058):
        eye = make_sphere(f"LP_Eye_{sx}", 0.020, col, m_eye, segs=8, rings=6, offset=(sx, 0.155, 0.85))
        eye.parent = root

    # Tousled Golden Storybook Hair
    hair_cap = make_sphere("LP_HairCap", 0.186, col, m_hair, segs=18, rings=12, scale=(1.04, 1.02, 0.92), offset=(0, -0.02, 0.89))
    hair_cap.parent = root
    tufts = [
        (0.0, 0.12, 1.04, (0.08, 0.12, 0.07), (0.3, 0, 0)),
        (0.11, 0.06, 1.01, (0.10, 0.08, 0.07), (0.1, 0.4, -0.3)),
        (-0.12, 0.05, 1.00, (0.10, 0.08, 0.07), (0.1, -0.4, 0.3)),
        (0.06, -0.10, 1.02, (0.09, 0.11, 0.07), (-0.3, 0.2, 0)),
        (-0.07, -0.11, 1.00, (0.09, 0.11, 0.07), (-0.3, -0.2, 0)),
    ]
    for idx, (hx, hy, hz, hsc, hrot) in enumerate(tufts):
        t = make_sphere(f"LP_HairTuft_{idx}", 1.0, col, m_hair, segs=10, rings=8, scale=hsc)
        t.location = (hx, hy, hz)
        t.rotation_euler = hrot
        t.parent = root

    # Flowing Golden Scarf (neck wrap + wind-swept ribbon tail!)
    neck_scarf = make_torus("LP_ScarfNeck", 0.11, 0.042, col, m_scarf, major_segs=20, minor_segs=10, offset=(0, 0, 0.68))
    neck_scarf.parent = root

    bm_sc = bmesh.new()
    segs = 14
    width = 0.085
    prev_pair = None
    for i in range(segs):
        t = i / (segs - 1)
        x = -0.04 - t * 0.12
        y = -0.11 - t * 0.62
        z = 0.67 + math.sin(t * math.pi * 1.6) * 0.12 - t * 0.04
        w = width * (1.0 - 0.18 * t)
        v1 = bm_sc.verts.new((x - w * 0.5, y, z + 0.012))
        v2 = bm_sc.verts.new((x + w * 0.5, y, z - 0.012))
        if prev_pair:
            bm_sc.faces.new((prev_pair[0], prev_pair[1], v2, v1))
        prev_pair = (v1, v2)
    bmesh.ops.solidify(bm_sc, geom=bm_sc.faces[:], thickness=0.018)
    scarf_tail = create_mesh_obj("LP_ScarfTail", bm_sc, col, m_scarf, smooth=True)
    scarf_tail.parent = root

    return col, root


# ===========================================================================
# Export Helper
# ===========================================================================
def export_collection_glb(col, filename):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in col.objects:
        obj.select_set(True)
    filepath = os.path.join(EXPORT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format='GLB',
        use_selection=True,
        export_apply=True,
        export_materials='EXPORT',
        export_yup=True,
    )
    size_kb = os.path.getsize(filepath) / 1024.0
    print(f"[EXPORTED] {filename} ({size_kb:.1f} KB)")


def arrange_constellation_for_blend(planet_roots, lp_root):
    """Arrange all 8 planets nicely in the saved .blend file so opening it in Blender looks gorgeous!"""
    positions = {
        "b612":        (0.0, 0.0, 0.0),
        "king":        (8.5, 4.2, 2.5),
        "vain":        (14.0, -3.5, 4.0),
        "tippler":     (6.0, -9.5, -2.0),
        "businessman": (-5.5, -10.5, 3.2),
        "lamplighter": (-11.0, -2.5, -1.5),
        "geographer":  (-8.5, 8.5, 2.8),
        "earth":       (0.0, 14.5, -1.0),
        "roses5000":   (10.5, 13.0, 2.2),
    }
    for key, root in planet_roots.items():
        root.location = positions[key]

    # Place Little Prince standing on B612
    lp_root.location = (0.95, 0.85, 2.38)
    lp_root.rotation_euler = (0.32, -0.36, 0.4)

    # Add nice twilight world & lights in the .blend file
    world = bpy.data.worlds.new("LittlePrince_StarryWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = hex_to_rgba("#0B1026", 1.0)
        bg.inputs["Strength"].default_value = 0.8

    # Key sun light
    sun_data = bpy.data.lights.new("Sunset_KeyLight", type='SUN')
    sun_data.energy = 3.2
    sun_data.color = (1.0, 0.86, 0.68)
    sun_obj = bpy.data.objects.new("Sunset_KeyLight", sun_data)
    sun_obj.rotation_euler = (0.75, 0.25, -0.6)
    bpy.context.scene.collection.objects.link(sun_obj)

    # Rim moonlight
    rim_data = bpy.data.lights.new("Starlight_Rim", type='SUN')
    rim_data.energy = 1.1
    rim_data.color = (0.62, 0.76, 1.0)
    rim_obj = bpy.data.objects.new("Starlight_Rim", rim_data)
    rim_obj.rotation_euler = (-0.8, -0.4, 2.2)
    bpy.context.scene.collection.objects.link(rim_obj)

    # Camera framed on B612 hero shot (full asteroid + Rose under glass dome + Little Prince)
    cam_data = bpy.data.cameras.new("Hero_Camera")
    cam_data.lens = 40
    cam_obj = bpy.data.objects.new("Hero_Camera", cam_data)
    cam_obj.location = (7.4, -8.6, 5.8)
    direction = Vector((0, 0, 0.75)) - cam_obj.location
    cam_obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(cam_obj)
    bpy.context.scene.camera = cam_obj


def main():
    reset_scene()
    print("=== Building The Little Prince 3D World in Blender", bpy.app.version_string, "===")

    builders = [
        ("b612", build_planet_b612),
        ("king", build_planet_king),
        ("vain", build_planet_vain),
        ("tippler", build_planet_tippler),
        ("businessman", build_planet_businessman),
        ("lamplighter", build_planet_lamplighter),
        ("geographer", build_planet_geographer),
        ("earth", build_planet_earth),
        ("roses5000", build_planet_roses5000),
    ]

    planet_roots = {}
    for key, fn in builders:
        col, root, rad = fn()
        export_collection_glb(col, f"{key}.glb")
        planet_roots[key] = root

    lp_col, lp_root = build_little_prince()
    export_collection_glb(lp_col, "little_prince.glb")

    # Arrange full constellation & save master .blend
    arrange_constellation_for_blend(planet_roots, lp_root)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)
    print(f"[SAVED] Master Blender scene: {BLEND_PATH}")
    print("=== Done! All 9 GLB models + .blend scene ready ===")


if __name__ == "__main__":
    main()
