"""Copias WebP responsive de las fotos seleccionadas para el portafolio.

Uso (desde apps/web, con Pillow instalado):
    python tools/photos.py public/images/obra [carpeta Fotos]

Lee los originales de la carpeta Fotos del cliente (por defecto, la que está junto
al repositorio) y nunca los modifica. Anchos: 640, 1024, 1600 y 2160 px, sin
pasar nunca del ancho original (no se amplían fotos de baja resolución).
Las medidas y anchos resultantes se registran a mano en src/data/photos.js.
"""
import os, sys
from PIL import Image, ImageOps

OUT = sys.argv[1]
FOTOS = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', 'Fotos')
STEPS = [640, 1024, 1600, 2160]

SEL = {
  # Casa Dapezi: avances de construcción
  'dapezi-fachada-andamios': 'Casa Dapezi/WhatsApp Image 2026-12-14 at 10.14.50 (8).jpeg',
  'dapezi-rotulo-obra': '../Montajes/cartel-logo-nuevo/cartel-logo-anie.png',  # montaje: logo Anie sobre la foto (9)
  'dapezi-niveles-superiores': 'Casa Dapezi/WhatsApp Image 2026-12-14 at 10.14.51.jpeg',
  'dapezi-corredor-planta-baja': 'Casa Dapezi/WhatsApp Image 2026-12-14 at 10.14.50 (2).jpeg',
  'dapezi-espacio-interior': 'Casa Dapezi/WhatsApp Image 2026-12-14 at 10.14.50 (7).jpeg',
  'dapezi-habitacion-obra-gris': 'Casa Dapezi/WhatsApp Image 2026-12-14 at 10.14.50 (3).jpeg',
  'dapezi-escalera': 'Casa Dapezi/WhatsApp Image 2026-12-14 at 10.14.50 (1).jpeg',
  'dapezi-escalera-trabajador': 'Casa Dapezi/WhatsApp Image 2026-12-14 at 10.14.50 (5).jpeg',
  'dapezi-muro-exterior': 'Casa Dapezi/WhatsApp Image 2026-12-14 at 10.14.50.jpeg',
  # Casa Dapezi: renders del diseño previsto
  'dapezi-render-fachada': 'Casa Dapezi/Render/WhatsApp Image 2026-09-01 at 19.07.38.jpeg',
  'dapezi-render-jardin': 'Casa Dapezi/Render/WhatsApp Image 2026-09-01 at 19.07.39 (1).jpeg',
  'dapezi-render-dormitorio': 'Casa Dapezi/Render/WhatsApp Image 2026-09-01 at 19.07.39.jpeg',
  # Casa Portalón
  'portalon-piscina-jacuzzi': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.14 (8).jpeg',
  'portalon-vista-general': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.14 (7).jpeg',
  'portalon-sala-vista': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.13 (2).jpeg',
  'portalon-borde-piscina': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.14 (13).jpeg',
  'portalon-cuneta-jardin': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.14 (12).jpeg',
  'portalon-formaleta-cuneta': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.14 (1).jpeg',
  'portalon-adoquin-entrada': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.15 (12).jpeg',
  'portalon-adoquin-circulo': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.15 (6).jpeg',
  'portalon-porcelanato-corredor': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.1501.jpeg',
  'portalon-bano-hexagonos': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.15 (1).jpeg',
  'portalon-hexagonos-colocacion': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.14 (5).jpeg',
  'portalon-cielo-madera-instalacion': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.14 (11).jpeg',
  'portalon-cielo-madera': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.14 (4).jpeg',
  'portalon-alero-madera': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.15.jpeg',
  'portalon-carpintero': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.15 (17).jpeg',
  'portalon-densglass': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.14 (2).jpeg',
  'portalon-enchape-piedra': 'Casa Portalon/WhatsApp Image 2026-12-14 at 10.07.15 (19).jpeg',
  # Las Olas
  'las-olas-piscina': 'Las Olas Dominicalito/WhatsApp Image 2026-12-14 at 10.05.08 (6).jpeg',
  'las-olas-cocina': 'Las Olas Dominicalito/WhatsApp Image 2026-12-14 at 10.05.07.jpeg',
  'las-olas-sala': 'Las Olas Dominicalito/WhatsApp Image 2026-12-14 at 10.05.07 (3).jpeg',
  'las-olas-bano-doble': 'Las Olas Dominicalito/WhatsApp Image 2026-12-14 at 10.05.08 (20).jpeg',
  'las-olas-lavamanos-piedra': 'Las Olas Dominicalito/WhatsApp Image 2026-12-14 at 10.05.07 (1).jpeg',
  'las-olas-tina': 'Las Olas Dominicalito/WhatsApp Image 2026-12-14 at 10.05.08 (11).jpeg',
  'las-olas-tina-piedra': 'Las Olas Dominicalito/WhatsApp Image 2026-12-14 at 10.05.08 (9).jpeg',
  'las-olas-alero': 'Las Olas Dominicalito/WhatsApp Image 2026-12-14 at 10.05.08 (3).jpeg',
  'las-olas-alero-instalacion': 'Las Olas Dominicalito/WhatsApp Image 2026-12-14 at 10.05.08.jpeg',
  'las-olas-deck': 'Las Olas Dominicalito/WhatsApp Image 2026-12-14 at 10.05.08 (17).jpeg',
}

manifest = {}
total = 0
for key, rel in SEL.items():
    src = os.path.join(FOTOS, rel)
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    w, h = im.size
    widths = [s for s in STEPS if s < w] + [w]
    widths = sorted(set(widths))
    for tw in widths:
        th = round(h * tw / w)
        out = im if tw == w else im.resize((tw, th), Image.LANCZOS)
        path = os.path.join(OUT, f'{key}-{tw}.webp')
        out.save(path, 'WEBP', quality=78, method=6)
        total += os.path.getsize(path)
    manifest[key] = {'src': rel, 'w': w, 'h': h, 'sizes': widths}
    print(key, w, h, widths)
print('total KB', total // 1024)
