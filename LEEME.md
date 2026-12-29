# Web de RDM.STUDIOS

## Verla
Doble clic en `index.html`. No necesita instalación, servidor ni conexión.

## Rellenar los datos
Todo está en `config.js`:

| Dato | Para qué sirve |
| --- | --- |
| `correo` | Aparece en Contacto y recibe los mensajes |
| `formulario.destino` | Dirección de FormSubmit que reenvía los mensajes a vuestro correo. Sin ella, el formulario abre el correo del visitante con el mensaje escrito |
| `formulario.camposExtra` | Opciones de FormSubmit. No lleva claves |

## Formulario
Los mensajes llegan a `contact.rdmstudios@gmail.com` con FormSubmit, gratis y sin cuenta. El primer envío manda a ese correo un enlace de activación: hasta que lo pulséis, la web avisa de que el mensaje no se ha enviado. Mirad también en spam.

Contra el spam lleva un campo trampa, un tiempo mínimo de 3 segundos, un máximo de mensajes por hora y navegador, y una lista de expresiones bloqueadas. Las dos últimas se cambian en `config.js`. Frenan a robots simples, no un ataque hecho a propósito.

Antes de publicar, completad el titular en `privacidad.html` (nombre legal, NIF y dirección).

## Publicarla
Subid todo menos `fuentes/`, `brand/`, `LEEME.md`, `LICENSE.md` y la carpeta oculta `.git`. Las direcciones de `index.html`, `robots.txt` y `sitemap.xml` ya apuntan a `https://rdm.studio/`.

## Carpetas
- `brand/`: logo original y versiones vectoriales (`logo.svg` y `logo-claro.svg`).
- `recursos/`: estilos, comportamiento, letra e imágenes de la web.
- `recursos/js/ordenador.js`: el ordenador antiguo en 3D de la portada. No usa librerías ni imágenes.
- `recursos/js/cuadro.js`: en la sección de Alcalá sale al azar, en cada carga, la cigüeña o Cervantes. `cervantes.js` lleva dentro el retrato, atribuido a Juan de Jáuregui (hacia 1600).
- `recursos/js/ritmo.js`: fluidez. Aplaza lo que no se ve al bajar muy deprisa y baja la resolución del 3D en los equipos que no llegan.
- `recursos/js/simbolos.js`: los «?» y «$» de píxeles que giran junto a las preguntas.
- `fuentes/conceptos/`: las seis webs inventadas de los ejemplos y sus versiones antiguas, en HTML editable.

## Proyectos
Los seis negocios son inventados y la web lo dice. No hay ningún negocio real.

## Licencias
- Outfit, Bricolage Grotesque, Archivo y Young Serif: SIL Open Font License.
- Letras del efecto glitch (`recursos/letras/glitch-*`, recortadas a las palabras que usan): Press Start 2P, Pacifico, Courier Prime, UnifrakturCook, Playfair Display, Rubik Mono One y Caveat. Todas con SIL Open Font License. Si cambiáis esas palabras, hay que volver a generarlas.
- GSAP: licencia estándar gratuita de GreenSock.
- Las letras de la animación de inicio son dibujos vectoriales hechos con tipografías de licencia libre.
