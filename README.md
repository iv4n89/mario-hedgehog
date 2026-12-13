# Mario Hedgehog

[Descargar y jugar sin conexión](https://github.com/iv4n89/mario-hedgehog/raw/refs/heads/main/Jugar.html) · [Jugar en el navegador](https://iv4n89.github.io/mario-hedgehog/)

Demo de navegador de Green Hill Zone, acto 1, con Mario. Usa las flechas para correr, ↓ en movimiento para rodar, espacio para saltar y R para volver al inicio. En móvil tienes botones bajo el juego.

Abre `docs/index.html` o ejecuta `python3 -m http.server 8000 --directory docs` y visita http://localhost:8000/.

GitHub Pages sirve la carpeta `/docs` de `main`. El juego funciona sin compilación ni ROM externas.

El looping y los túneles siguen recorridos aproximados. Las plataformas son estáticas y las colisiones laterales y de techo están incompletas. La demo incluye una selección de enemigos y carece de sonido.

Proyecto de aficionados sin afiliación con Sega ni Nintendo. Los gráficos y personajes pertenecen a sus respectivos titulares.

## Desarrollo

Ejecuta `node test.cjs` para comprobar saltos, frenado, ataques, túneles, recorrido hasta meta y límites del terreno. Usa `python3 build.py` para actualizar Jugar.html tras editar docs.
