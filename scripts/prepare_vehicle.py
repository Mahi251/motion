import argparse
from math import cos, pi, sin
from pathlib import Path
import sys

import bpy
from mathutils import Matrix, Vector


def remove_concept_marks():
    # Image 3 is shared by both plates and several emissive slots.
    # Images 10 and 11 contain sidewall lettering in color and relief.
    marked_names = ("Image_3", "Image_10", "Image_11")
    marked = {bpy.data.images.get(name) for name in marked_names}
    if None in marked:
        raise ValueError("Expected the evaluated Car Concept source texture layout")
    for material in bpy.data.materials:
        if not material.use_nodes:
            continue
        for node in list(material.node_tree.nodes):
            if node.type == "TEX_IMAGE" and node.image in marked:
                for socket in node.outputs:
                    for link in socket.links:
                        if link.to_node.type == "BSDF_PRINCIPLED" and link.to_socket.name == "Emission Color":
                            link.to_socket.default_value = (0, 0, 0, 1)
                            link.to_node.inputs["Emission Strength"].default_value = 0
                material.node_tree.nodes.remove(node)
    for image in marked:
        bpy.data.images.remove(image, do_unlink=True)

    neutral_surfaces = {
        "License": (0.036, 0.039, 0.042, 1),
        "Tireside": (0.014, 0.014, 0.014, 1),
        "Interior 3 Carmine": (0.16, 0.072, 0.029, 1),
        "Paint 1 Carmine": (0.045, 0.158, 0.175, 1),
    }
    for name, color in neutral_surfaces.items():
        for node in bpy.data.materials[name].node_tree.nodes:
            if node.type == "BSDF_PRINCIPLED":
                node.inputs["Base Color"].default_value = color

    emblem = bpy.data.objects.get("InteriorSteeringEmblem")
    if emblem:
        bpy.data.objects.remove(emblem, do_unlink=True)

    roles = {"Paint 1 Carmine": "MOTION_Paint", "Headlight": "MOTION_Headlight"}
    for original, role in roles.items():
        material = bpy.data.materials.get(original)
        if not material:
            raise ValueError(f"Expected concept material {original}")
        material.name = role


def part_id(obj):
    ancestors = []
    while obj:
        ancestors.append(obj.name)
        obj = obj.parent
    for group, part in (
        ("WheelFrontL", "wheel-1-1"), ("WheelFrontR", "wheel--1-1"),
        ("WheelRearL", "wheel-1--1"), ("WheelRearR", "wheel--1--1"),
        ("BodyDoorLColor1", "door-right"), ("BodyDoorRColor1", "door-left"),
        ("BodyHood", "front-body"), ("BodyRearPanelsColor1", "rear-body"),
    ):
        if group in ancestors:
            return part
    name = ancestors[0]
    if name == "Engine":
        return "powertrain"
    if name == "Axles":
        return "suspension"
    if name in ("BodyUnderside", "InteriorFloor"):
        return "chassis"
    if name in ("BodyPanelsColor2", "License Plate"):
        return "sills"
    if name.startswith(("BodyRoof", "BodyWind", "BodyPillars")):
        return "canopy"
    return "cockpit"


def metal(name, color, roughness=.3, metallic=.78):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    return mat


def xyz(point):
    x, y, z = point
    return Vector((x, -z, y))


def apply_material(obj, mat, group):
    transform = obj.matrix_world.copy()
    obj.parent = group
    obj.matrix_world = transform
    obj.data.materials.append(mat)
    return obj


def shaft(name, a, b, radius, material, group, sides=16):
    a, b = xyz(a), xyz(b)
    direction = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=sides, radius=radius, depth=direction.length, location=(a+b)/2)
    obj = bpy.context.object
    obj.name = name
    obj.rotation_euler = direction.to_track_quat('Z', 'Y').to_euler()
    for polygon in obj.data.polygons:
        polygon.use_smooth = len(polygon.vertices) == 4
    bpy.context.view_layer.update()
    return apply_material(obj, material, group)


def housing(name, center, size, bevel, material, group):
    bpy.ops.mesh.primitive_cube_add(size=1, location=xyz(center))
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = (size[0], size[2], size[1])
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    modifier = obj.modifiers.new("Cast housing radius", 'BEVEL')
    modifier.width, modifier.segments = bevel, 3
    modifier = obj.modifiers.new("Cast face normals", 'WEIGHTED_NORMAL')
    return apply_material(obj, material, group)


def conduit(name, points, radius, material, group):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution = '3D', radius, 2
    spline = curve.splines.new('POLY')
    spline.points.add(len(points)-1)
    for point, value in zip(spline.points, points):
        point.co = (*xyz(value), 1)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    return apply_material(obj, material, group)


def mechanical_detail(groups):
    aluminum = metal("Machined aluminum", (.34,.39,.41))
    cast = metal("Cast aluminum", (.14,.17,.19), .41)
    brushed = metal("Black oxide steel", (.026,.031,.032), .36)
    copper = metal("Copper anodized fitting", (.47,.19,.057), .24)
    hose = metal("Braided hose and boots", (.02,.026,.024), .64, .05)
    drive = groups["powertrain"]
    housing("Machined cam cover", (0,.691,1.68), (.61,.142,.38), .043, cast, drive)
    for x in (-.28,-.21,-.14,-.07,0,.07,.14,.21,.28):
        housing("Cooling rib", (x,.782,1.68), (.029,.037,.295), .005, aluminum, drive)
    for sign in (-1,1):
        for dz in (-.12,0,.12):
            conduit("Exhaust runner", [
                (sign*.26,.62,1.69+dz), (sign*.37,.62,1.73+dz),
                (sign*.46,.52,1.76+dz), (sign*.47,.414,1.79+dz),
            ], .024, cast, drive)
        conduit("Oil line", [(sign*.09,.81,1.51),(sign*.28,.82,1.48),
                            (sign*.43,.74,1.43),(sign*.46,.55,1.40)], .017, hose, drive)
        shaft("Hose coupling", (sign*.43,.73,1.43), (sign*.44,.66,1.424), .03, copper, drive)
        for x,z in ((.22,1.51),(.22,1.84),(.30,1.54),(.30,1.82)):
            shaft("Cam cover fastener", (sign*x,.758,z), (sign*x,.807,z), .014, brushed, drive, 6)
    # Front engine, central driver: drive runs below the 0.27 m cabin floor to a rear transaxle,
    # leaving the footwell and pedal box clear for the cockpit camera.
    gearbox = groups["transmission"]
    housing("Clutch housing", (0,.215,1.40), (.36,.15,.22), .05, cast, gearbox)
    shaft("Torque tube", (0,.20,1.29), (0,.20,-1.40), .052, brushed, gearbox, 20)
    for z in (.70,-.10,-.90):
        housing("Torque tube carrier", (0,.205,z), (.20,.06,.05), .012, cast, gearbox)
    housing("Transaxle case", (0,.30,-1.66), (.44,.27,.46), .07, aluminum, gearbox)
    housing("Differential cover", (0,.29,-1.92), (.34,.21,.07), .03, cast, gearbox)
    shaft("Input flange", (0,.21,-1.40), (0,.21,-1.45), .07, cast, gearbox)
    for z in (-1.80,-1.69,-1.58,-1.47):
        housing("Cast web", (0,.445,z), (.34,.03,.026), .010, cast, gearbox)
        for x in (-.164,.164):
            shaft("Case flange bolt", (x,.43,z), (x,.465,z), .015, brushed, gearbox, 6)
    for sign in (-1,1):
        shaft("Half-shaft", (sign*.24,.32,-1.62), (sign*.80,.54,-1.40), .028, brushed, gearbox)
        shaft("CV boot", (sign*.24,.32,-1.62), (sign*.33,.355,-1.585), .045, hose, gearbox, 12)
    suspension = groups["suspension"]
    for sign in (-1,1):
        for z in (-1.39,1.40):
            # Keep the front upper mounts forward of the cockpit bulkhead.
            if z > 0:
                z += .10
            drop = .19 if z > 0 else 0
            for y,dz in ((.322,.22),(.63,.143)):
                y -= drop * (1 if y > .5 else .22)
                hub=(sign*.91,y,z)
                for end in (-1,1):
                    start=(sign*.47,y-.029,z+end*dz)
                    shaft("Control arm",start,hub,.037,cast,suspension)
                    shaft("Inner control arm bushing",(start[0],start[1],start[2]-.042),
                          (start[0],start[1],start[2]+.042),.06,hose,suspension)
            top=(sign*.60,.86-drop,z-.06)
            lower=(sign*.85,.43,z)
            shaft("Damped strut",top,lower,.043,aluminum,suspension)
            spring=[]
            for i in range(85):
                t=i/84
                angle=t*12*pi
                spring.append((sign*(.62+.205*t)+cos(angle)*.068,.82-.33*t-drop*(1-t),
                               z-.047+.045*t+sin(angle)*.068))
            conduit("Coil spring",spring,.016,copper,suspension)


def seat_stitching(group):
    upholstery = [bpy.data.objects.get(name) for name in ("InteriorSeatsColor1", "InteriorSeatsColor2")]
    bpy.context.view_layer.update()
    curve = bpy.data.curves.new("Topstitched leather seams", 'CURVE')
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution = '3D', .0028, 1
    for x in (-.60,-.36,.36,.60):
        for i in range(28):
            pair = []
            for y in (.616+i*.016, .624+i*.016):
                origin = xyz((x,y,.67))
                axis = xyz((0,0,-1))
                hits = []
                for obj in upholstery:
                    if obj is None:
                        continue
                    local = obj.matrix_world.inverted()
                    hit, point, _, _ = obj.ray_cast(local @ origin, local.to_3x3() @ axis, distance=1.4)
                    if hit:
                        hits.append(obj.matrix_world @ point)
                if hits:
                    pair.append(min(hits, key=lambda point:(point-origin).length)-axis*.003)
            if len(pair) == 2 and (pair[0]-pair[1]).length < .031:
                spline = curve.splines.new('POLY')
                spline.points.add(1)
                for point, value in zip(spline.points, pair):
                    point.co = (*value, 1)
    if len(curve.splines):
        obj = bpy.data.objects.new(curve.name,curve)
        bpy.context.collection.objects.link(obj)
        apply_material(obj, metal("Saddle leather topstitch", (.44,.255,.122), .71, 0), group)


def carbon_trim():
    material = bpy.data.materials.get("Paint 2 Carmine")
    if not material or not material.use_nodes:
        return
    nodes = material.node_tree.nodes
    shader = next(node for node in nodes if node.type == "BSDF_PRINCIPLED")
    if shader.inputs["Base Color"].is_linked:
        return
    image = bpy.data.images.new("Twill carbon weave", width=64, height=64, alpha=False)
    pixels = []
    for y in range(64):
        for x in range(64):
            warp = (x//8 + y//8) % 4 in (0,1)
            stripe = (x if warp else y) % 8
            value = .018 + .044*sin((stripe+.5)*pi/8)**2
            pixels.extend((value, value*1.03, value*1.06, 1))
    image.pixels = pixels
    texture = nodes.new("ShaderNodeTexImage")
    texture.image = image
    coords = nodes.new("ShaderNodeTexCoord")
    scale = nodes.new("ShaderNodeMapping")
    scale.inputs["Scale"].default_value = (12,12,1)
    material.node_tree.links.new(coords.outputs["UV"],scale.inputs["Vector"])
    material.node_tree.links.new(scale.outputs["Vector"],texture.inputs["Vector"])
    material.node_tree.links.new(texture.outputs["Color"],shader.inputs["Base Color"])


def regroup():
    shift = Vector((0,.08,.184))
    members = [(obj, part_id(obj), Matrix.Translation(shift) @ obj.matrix_world)
               for obj in bpy.data.objects if obj.type == 'MESH']
    origins = {
        "door-left":(-1.087,-.918,.827), "door-right":(1.089,-.918,.827),
        "wheel-1-1":(.97,-1.41,.564), "wheel--1-1":(-.98,-1.40,.564),
        "wheel-1--1":(.98,1.39,.564), "wheel--1--1":(-.98,1.39,.564),
        "transmission":(0,0,0),
    }
    groups = {}
    for part in sorted({key for _, key, _ in members} | origins.keys()):
        group = bpy.data.objects.new("motion_" + part, None)
        bpy.context.collection.objects.link(group)
        group.location = origins.get(part, (0,0,0))
        groups[part] = group
    bpy.context.view_layer.update()
    for obj, part, transform in members:
        obj.parent = groups[part]
        if obj.name == "Engine":
            sump = Vector((0,0,.319))
            transform = Matrix.Translation(sump) @ Matrix.Diagonal((1,1,.70,1)) @ Matrix.Translation(-sump) @ transform
        obj.matrix_world = transform
    mechanical_detail(groups)
    seat_stitching(groups["cockpit"])
    carbon_trim()
    for obj in list(bpy.context.scene.objects):
        if obj.type == 'EMPTY' and obj not in groups.values() and not obj.children:
            bpy.data.objects.remove(obj, do_unlink=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("target", type=Path)
    parser.add_argument("--khronos-concept", action="store_true")
    parser.add_argument("--decimate", type=float, default=1)
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])

    if args.source.suffix.lower() == ".blend":
        bpy.ops.wm.open_mainfile(filepath=str(args.source), use_scripts=False)
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(args.source))
    if args.khronos_concept:
        remove_concept_marks()
        regroup()
    if args.decimate < 1:
        for obj in bpy.context.scene.objects:
            if obj.type == "MESH" and len(obj.data.polygons) > 3000:
                modifier = obj.modifiers.new("Web mesh budget", 'DECIMATE')
                modifier.ratio = args.decimate
    for image in bpy.data.images:
        if max(image.size, default=0) > 1024:
            factor = 1024 / max(image.size)
            image.scale(*(max(1, round(value*factor)) for value in image.size))
    if not any(obj.type == "MESH" for obj in bpy.context.scene.objects):
        raise ValueError("The scene contains no meshes")
    bpy.ops.export_scene.gltf(
        filepath=str(args.target),
        export_format="GLB",
        export_yup=True,
        export_cameras=False,
        export_lights=False,
        export_apply=True,
        export_image_format="AUTO",
        export_image_quality=84,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
        use_selection=False,
    )


if __name__ == "__main__":
    main()
