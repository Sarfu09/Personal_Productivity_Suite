import os
import shutil


def organize(folder):
    if not os.path.exists(folder):
        return {"success": False, "message": "Folder not found!"}

    moved = []
    for file in os.listdir(folder):
        if file.endswith(".jpg"):
            os.makedirs(os.path.join(folder, "Images"), exist_ok=True)
            shutil.move(
                os.path.join(folder, file),
                os.path.join(folder, "Images", file),
            )
            moved.append(file)
        elif file.endswith(".pdf"):
            os.makedirs(os.path.join(folder, "PDFs"), exist_ok=True)
            shutil.move(
                os.path.join(folder, file),
                os.path.join(folder, "PDFs", file),
            )
            moved.append(file)

    if moved:
        return {"success": True, "message": "Files organized successfully!", "moved": moved}
    return {"success": True, "message": "No .jpg or .pdf files found to organize.", "moved": []}
