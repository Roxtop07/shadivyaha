#!/bin/bash
# Generate ShadiVyaha studio-dashboard imagery (Talvex-inspired, wedding-themed)
# All sizes are multiples of 32.
set -e
cd /home/z/my-project
mkdir -p ./public/images/talvex

z-ai image -p "Photorealistic portrait headshot of a confident Indian man in his 30s, wedding operations planner, short dark hair, trimmed beard, cream linen blazer over white shirt, warm golden studio lighting, soft cream bokeh background, professional editorial photography, high quality, detailed" -o ./public/images/talvex/av-kabir.png -s 1024x1024

z-ai image -p "Photorealistic editorial luxury portrait of an Indian bride and groom, bride in crimson and gold lehenga with embroidered dupatta, groom in ivory sherwani with safa turban, standing close together smiling softly, royal palace courtyard at dusk with marigold garlands and warm lantern light, cinematic wedding photography, vertical composition, upper half of frame focuses on the couple, high quality, detailed" -o ./public/images/talvex/hero-couple.png -s 896x1152

z-ai image -p "Photorealistic flat lay of a professional mirrorless camera with a large prime lens resting on cream silk fabric scattered with marigold petals and gold accents, top-down view, warm soft lighting, luxury editorial product photography, high quality, detailed" -o ./public/images/talvex/gear-camera.png -s 1344x768

z-ai image -p "Photorealistic portrait headshot of a young Indian woman, elegant traditional gold jhumka earrings, gentle smile, warm golden lighting, soft cream bokeh background, editorial photography, high quality, detailed" -o ./public/images/talvex/av-diya.png -s 1024x1024

z-ai image -p "Photorealistic portrait headshot of a young Indian man with a full beard wearing a maroon bandhgala jacket, warm confident smile, golden hour lighting, soft cream bokeh background, editorial photography, high quality, detailed" -o ./public/images/talvex/av-arjun.png -s 1024x1024

z-ai image -p "Photorealistic portrait headshot of an Indian woman in her late 20s, wedding coordinator look, hair in a low bun, minimal gold jewelry, sage green kurta, professional warm smile, soft studio lighting, cream bokeh background, editorial photography, high quality, detailed" -o ./public/images/talvex/av-mira.png -s 1024x1024

echo "ALL TALVEX IMAGES GENERATED"
