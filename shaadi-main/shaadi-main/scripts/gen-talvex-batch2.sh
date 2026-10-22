#!/bin/bash
# Generate remaining ShadiVyaha studio-dashboard imagery (skips existing files).
set -e
cd /home/z/my-project
mkdir -p ./public/images/talvex

gen() {
  local out="$1"; shift
  local prompt="$1"; shift
  local size="$1"; shift
  if [ -s "./public/images/talvex/$out" ]; then
    echo "SKIP $out (exists)"
    return 0
  fi
  z-ai image -p "$prompt" -o "./public/images/talvex/$out" -s "$size"
}

gen hero-couple.png "Photorealistic editorial luxury portrait of an Indian bride and groom, bride in crimson and gold lehenga with embroidered dupatta, groom in ivory sherwani with safa turban, standing close together smiling softly, royal palace courtyard at dusk with marigold garlands and warm lantern light, cinematic wedding photography, vertical composition, upper half of frame focuses on the couple, high quality, detailed" 864x1152

gen gear-camera.png "Professional DSLR camera with a prime lens placed on a soft cream cloth beside bright orange marigold flowers, top-down flat lay, warm soft daylight, elegant editorial still-life photography" 1344x768

gen av-diya.png "Photorealistic portrait headshot of a young Indian woman, elegant traditional gold jhumka earrings, gentle smile, warm golden lighting, soft cream bokeh background, editorial photography, high quality, detailed" 1024x1024

gen av-arjun.png "Photorealistic portrait headshot of a young Indian man with a full beard wearing a maroon bandhgala jacket, warm confident smile, golden hour lighting, soft cream bokeh background, editorial photography, high quality, detailed" 1024x1024

gen av-mira.png "Photorealistic portrait headshot of an Indian woman in her late 20s, wedding coordinator look, hair in a low bun, minimal gold jewelry, sage green kurta, professional warm smile, soft studio lighting, cream bokeh background, editorial photography, high quality, detailed" 1024x1024

echo "BATCH COMPLETE: $(ls ./public/images/talvex/ | wc -l)/6 images"
