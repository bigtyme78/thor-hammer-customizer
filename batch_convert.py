# To run this script in Blender:
# & "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" --background --python "c:\Users\grego\.gemini\antigravity-ide\scratch\thor-hammer-customizer\batch_convert.py"

import os
import re
import json
import bpy
import mathutils

# CONFIGURED PATHS
INPUT_DIR = r"F:\3mf to glb test folder blendar"
OUTPUT_DIR = r"c:\Users\grego\.gemini\antigravity-ide\scratch\thor-hammer-customizer\public\models\converted"
MANIFEST_FILE = os.path.join(OUTPUT_DIR, "logo_manifest.json")

os.makedirs(OUTPUT_DIR, exist_ok=True)
manifest_data = []

def slugify(text):
    """Converts a title or filename into a web-safe hyphenated slug."""
    text = text.lower().strip()
    text = re.sub(r'[^a-z0-9]+', '-', text)
    text = re.sub(r'-+', '-', text)
    return text.strip('-')

def clear_scene():
    """Safely clears the scene of objects, meshes, materials, and other block data."""
    if bpy.context.active_object and bpy.context.active_object.mode != 'OBJECT':
        bpy.ops.object.mode_set(mode='OBJECT')

    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)

    for block in bpy.data.meshes:
        if block.users == 0:
            bpy.data.meshes.remove(block)
    for block in bpy.data.materials:
        if block.users == 0:
            bpy.data.materials.remove(block)
    for block in bpy.data.textures:
        if block.users == 0:
            bpy.data.textures.remove(block)
    for block in bpy.data.images:
        if block.users == 0:
            bpy.data.images.remove(block)

def import_file(file_path):
    """Imports .3mf or .stl files using Blender fallback operators."""
    ext = os.path.splitext(file_path)[1].lower()
    
    if ext == '.stl':
        try:
            if hasattr(bpy.ops.import_mesh, "stl"):
                bpy.ops.import_mesh.stl(filepath=file_path)
                return True
            elif hasattr(bpy.ops.wm, "stl_import"):
                bpy.ops.wm.stl_import(filepath=file_path)
                return True
        except Exception as e:
            print(f"STL Import failed: {e}")
            return False

    elif ext == '.3mf':
        operators = [
            ("wm", "3mf_import"),
            ("import_mesh", "threemf"),
            ("import_scene", "threemf"),
            ("import_mesh", "three_mf"),
            ("import_scene", "three_mf"),
            ("import_scene", "threemf_import"),
        ]
        for module, op_name in operators:
            try:
                op_module = getattr(bpy.ops, module, None)
                if op_module:
                    op = getattr(op_module, op_name, None)
                    if op:
                        op(filepath=file_path)
                        return True
            except Exception as e:
                continue

    return False

def process_model_file(file_path, file_name):
    """Clears scene, imports 3MF/STL, normalizes origin/scale, and exports clean GLB."""
    clear_scene()
    
    raw_title = os.path.splitext(file_name)[0]
    slug_name = slugify(raw_title)
    
    # 1. Import model with error catching
    try:
        if not import_file(file_path):
            print(f"❌ FAILED to import {file_name}: No compatible importer found.")
            return None
    except Exception as err:
        print(f"❌ ERROR importing {file_name}: {err}")
        return None

    # Get imported mesh objects
    imported_objs = [obj for obj in bpy.context.scene.objects if obj.type == 'MESH']
    
    if not imported_objs:
        print(f"⚠️ Skipping {file_name}: No mesh geometry found.")
        return None

    # 2. Join parts into a single multi-material object
    bpy.ops.object.select_all(action='DESELECT')
    for obj in imported_objs:
        obj.hide_set(False)
        obj.select_set(True)
    
    bpy.context.view_layer.objects.active = imported_objs[0]
    
    if len(imported_objs) > 1:
        try:
            bpy.ops.object.join()
        except Exception as join_err:
            print(f"Warning during join for {file_name}: {join_err}")

    logo_obj = bpy.context.view_layer.objects.active
    logo_obj.name = slug_name

    # Ensure only active logo object is selected
    bpy.ops.object.select_all(action='DESELECT')
    logo_obj.select_set(True)
    bpy.context.view_layer.objects.active = logo_obj

    # 3. Align Origin to Center & Bottom (0,0,0)
    try:
        bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
        bbox = [logo_obj.matrix_world @ mathutils.Vector(corner) for corner in logo_obj.bound_box]
        min_z = min(corner.z for corner in bbox)
        logo_obj.location.z -= min_z
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    except Exception as align_err:
        print(f"Warning aligning origin for {file_name}: {align_err}")

    # 4. Export Web-Safe GLB
    output_filename = f"{slug_name}.glb"
    output_glb_path = os.path.join(OUTPUT_DIR, output_filename)

    try:
        bpy.ops.export_scene.gltf(
            filepath=output_glb_path,
            export_format='GLB',
            use_selection=True,
            export_draco_mesh_compression_enable=True,
            export_draco_mesh_compression_level=6,
            export_materials='EXPORT'
        )
        print(f"✅ SUCCESS: Converted {file_name} -> {output_filename}")

        return {
            "id": slug_name,
            "name": raw_title.replace("_", " ").replace("-", " ").title(),
            "glb_file": output_filename,
            "source_file": file_name,
            "glbUrl": f"/models/converted/{output_filename}"
        }
    except Exception as export_err:
        print(f"❌ ERROR exporting GLB for {file_name}: {export_err}")
        return None

if __name__ == "__main__":
    print(f"\n==========================================")
    print(f"Starting Batch Conversion: {INPUT_DIR}")
    print(f"Target Output: {OUTPUT_DIR}")
    print(f"==========================================\n")
    
    if os.path.exists(INPUT_DIR):
        for root, dirs, files in os.walk(INPUT_DIR):
            for file in files:
                if file.lower().endswith(('.3mf', '.stl')):
                    full_path = os.path.join(root, file)
                    logo_meta = process_model_file(full_path, file)
                    if logo_meta:
                        manifest_data.append(logo_meta)

        with open(MANIFEST_FILE, 'w') as f:
            json.dump({"logos": manifest_data}, f, indent=2)

        print(f"\n==========================================")
        print(f"Done! {len(manifest_data)} models converted.")
        print(f"Manifest written to: {MANIFEST_FILE}")
        print(f"==========================================\n")
    else:
        print(f"⚠️ Input folder {INPUT_DIR} not found. Please verify the folder path.")