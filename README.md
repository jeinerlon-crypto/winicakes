# Wini Cakes · Tortas personalizadas y quesillos

Página web para un emprendimiento de repostería en los Valles del Tuy y Caracas (Venezuela). Las clientas llegan escaneando un **código QR** de la tarjeta de presentación, arman su pedido en un formulario y se les abre **WhatsApp con el mensaje ya escrito**.

🔗 **Sitio publicado:** [winicakes.netlify.app](https://winicakes.netlify.app)

![Wini Cakes en celular](docs/captura.png)
<!-- Agrega tus capturas en la carpeta docs/ -->

## El problema

Los pedidos llegaban por mensajes sueltos y faltaban datos: la fecha, para cuántas personas, la zona de entrega o la forma de pago. Eso obligaba a repetir preguntas por chat antes de poder cotizar.

## La solución

- **Formulario "Arma tu pedido"** con producto, número de personas, fecha, sabor o idea, tipo de entrega, zona y forma de pago.
- **Validaciones de negocio:** fecha mínima con 3 días de anticipación, zona obligatoria si es delivery y sector obligatorio para Caracas.
- **Delivery configurable:** el sistema calcula y muestra si el envío es gratis o tiene costo según la zona, desde un solo objeto de configuración.
- **Mensaje de WhatsApp generado automáticamente,** ordenado y con todos los datos, para que Wini cotice sin preguntar nada más.
- Catálogo, galería, pasos para pedir y preguntas frecuentes.
- **Diseño mobile-first,** porque casi todos los visitantes llegan desde el QR con el celular.
- **Detalles de calidad:** fuentes locales, imágenes en WebP, metadatos para compartir en redes (Open Graph), ícono instalable y respeto a la preferencia de "reducir movimiento" en las animaciones.

## Tecnologías

| Parte | Tecnologías |
|---|---|
| Frontend | HTML, CSS y JavaScript sin frameworks ni build |
| Integración | Enlaces `wa.me` de WhatsApp con el mensaje codificado |
| Publicación | Netlify, con despliegue automático en cada `git push` |

## Configuración

Todo lo que cambia el negocio está al inicio de [`js/main.js`](js/main.js):

```js
const WHATSAPP = "58XXXXXXXXXX";   // número de WhatsApp con código de país
const DIAS_MINIMOS = 3;            // anticipación mínima para pedidos
const DELIVERY = {
  moneda: "$",
  vallesDelTuy: 0,                 // 0 = gratis, null = "se confirma al cotizar"
  caracas: null,
  condicionGratis: "en pedidos desde $40",
};
```

## Probarlo en tu computador

1. Clona el repo y ábrelo en VS Code.
2. Ábrelo con la extensión **Live Server**.

No necesita instalación ni base de datos.

## Estructura

```
index.html      página completa (portada, productos, galería, pedido, preguntas)
css/styles.css  estilos, paleta frutos rojos y fuentes locales
js/main.js      configuración, validaciones y mensaje de WhatsApp
img/            fotos en WebP, íconos e imagen para redes
fonts/          Fraunces, Caveat y Nunito (woff2)
```

## Autor

**Jeiner Camacho** · Desarrollador Full Stack Junior · Medellín, Colombia
[Portafolio](https://jeinerlon-crypto.github.io/portafolio) · [GitHub](https://github.com/jeinerlon-crypto)
