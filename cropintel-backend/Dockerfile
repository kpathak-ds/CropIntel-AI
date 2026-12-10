FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    MPLCONFIGDIR=/tmp/matplotlib \
    YOLO_CONFIG_DIR=/tmp/Ultralytics \
    TORCH_HOME=/tmp/torch \
    PORT=7860

RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

RUN useradd -m -u 1000 appuser
WORKDIR /app

COPY requirements.txt .
RUN pip install --upgrade pip && pip install -r requirements.txt

COPY --chown=1000:1000 . .

# Render does not run git-lfs pull during repo clone; fetch real model binaries if files are LFS pointers
RUN set -e; \
    BASE_LFS_URL="https://media.githubusercontent.com/media/kpathak-ds/CropIntel-AI/main/cropintel-backend"; \
    for f in \
      crop_classifier.pth \
      disease_classifier.pth \
      final_model.h5 \
      yolo11n.pt \
      training.py/plant_encoder.pkl \
      training.py/plant_model.pkl \
      training.py/plant_moisture_model.pkl; do \
      if head -n 1 "$f" 2>/dev/null | grep -q "git-lfs.github.com/spec/v1"; then \
        echo "Fetching Git LFS binary for $f..."; \
        curl -fSL "$BASE_LFS_URL/$f" -o "$f"; \
      fi; \
    done && \
    chown -R 1000:1000 /app

USER 1000
EXPOSE 7860

CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-7860}"]
