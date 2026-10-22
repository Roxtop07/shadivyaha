#!/bin/bash
# Generate ShadiVyaha landing page imagery (all sizes are multiples of 32)
set -e
cd /home/z/my-project

z-ai image -p "Majestic royal Indian palace hotel in Jaipur at dusk, Rajput architecture with domes and arched windows, warm golden lights glowing, marble courtyard reflection, luxury romantic atmosphere, cinematic photography, high quality, detailed" -o ./public/images/hero-palace.png -s 1344x768

z-ai image -p "Elegant Indian mehendi ceremony setup in a palace courtyard, marigold and rose floral decor, brass lanterns, henna artists table, colorful silk cushions, daytime soft light, luxury wedding photography, high quality, detailed" -o ./public/images/mehendi.png -s 1344x768

z-ai image -p "Glamorous Indian sangeet night celebration, illuminated stage with drapes and chandeliers, golden string lights, dance floor under stars, deep maroon and gold decor, luxury wedding venue, high quality, detailed" -o ./public/images/sangeet.png -s 1344x768

z-ai image -p "Luxury Indian wedding mandap for pheras, red and gold floral canopy, sacred fire, ornate pillars with marigold garlands, candlelit pathway, royal palace garden at evening, high quality, detailed" -o ./public/images/pheras.png -s 1344x768

z-ai image -p "Royal palace garden farewell brunch in India, elegant table settings under white canopies, pastel florals, morning sunlight through palm trees, champagne and fresh flowers, luxury hospitality, high quality, detailed" -o ./public/images/brunch.png -s 1344x768

echo "ALL IMAGES GENERATED"
