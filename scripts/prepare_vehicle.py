import argparse
from pathlib import Path
import sys

import bpy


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
        "Interior 3 Carmine": (0.055, 0.027, 0.018, 1),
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


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("target", type=Path)
    parser.add_argument("--khronos-concept", action="store_true")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])

    if args.source.suffix.lower() == ".blend":
        bpy.ops.wm.open_mainfile(filepath=str(args.source), use_scripts=False)
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(args.source))
    if args.khronos_concept:
        remove_concept_marks()
    if not any(obj.type == "MESH" for obj in bpy.context.scene.objects):
        raise ValueError("The scene contains no meshes")
    bpy.ops.export_scene.gltf(
        filepath=str(args.target),
        export_format="GLB",
        export_yup=True,
        export_cameras=False,
        export_lights=False,
        use_selection=False,
    )


if __name__ == "__main__":
    main()
