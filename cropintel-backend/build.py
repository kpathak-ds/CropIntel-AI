import os
import urllib.request

BASE_LFS_URL = (
    "https://media.githubusercontent.com/media/kpathak-ds/CropIntel-AI/main/cropintel-backend"
)
LFS_FILES = [
    "crop_classifier.pth",
    "disease_classifier.pth",
    "final_model.h5",
    "yolo11n.pt",
    "training.py/plant_encoder.pkl",
    "training.py/plant_model.pkl",
    "training.py/plant_moisture_model.pkl",
]


def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    for rel_path in LFS_FILES:
        full_path = os.path.join(base_dir, rel_path)
        if not os.path.exists(full_path):
            print(f"Missing {rel_path}")
            continue
        with open(full_path, "rb") as f:
            header = f.read(128)
        if b"git-lfs.github.com/spec/v1" in header:
            url = f"{BASE_LFS_URL}/{rel_path}"
            print(f"Fetching Git LFS binary for {rel_path}...")
            urllib.request.urlretrieve(url, full_path)
        size_mb = os.path.getsize(full_path) / (1024 * 1024)
        print(f"Verified {rel_path}: {size_mb:.2f} MB")


if __name__ == "__main__":
    main()
