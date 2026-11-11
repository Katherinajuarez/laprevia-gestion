# La Previa - Sistema de Gestión de Pedidos y Recaudación

Bienvenido a la documentación de **La Previa**, una aplicación web ligera y profesional diseñada para optimizar la toma de pedidos, el seguimiento de entregas y el control de recaudación diaria para comercios gastronómicos como pizzerías y rotiserías.

## 📋 Descripción del Proyecto

**La Previa** es un panel interactivo de administración que permite gestionar el ciclo de vida de los pedidos en tiempo real. Funciona totalmente en el navegador (client-side) utilizando **LocalStorage**, lo que garantiza un funcionamiento fluido, inmediato y sin costo de infraestructura ni necesidad de bases de datos externas.

### Características Principales

* **Control de Pedidos en Tiempo Real:** Gestión de pedidos divididos por tipo de entrega (Retiro en local o Delivery).

* **Gestión de Estados:** Permite cambiar el estado del pedido entre *Pendiente* y *Entregado* de forma dinámica.

* **Cálculo Automático de Costos:** Previsualizador dinámico de totales calculando subtotal y costo de envío.

* **Métricas Diarias:** Indicadores superiores que calculan pedidos pendientes, entregados y la recaudación total de la jornada.

* **Gestión de Jornada Nocturna:** Algoritmo que contempla el ciclo comercial nocturno (ej. de 21:00 a 02:00 hs), asignando correctamente los pedidos tomados después de medianoche a la misma jornada comercial.

* **Historial por Día:** Filtro especial para consultar tanto el resumen de recaudación acumulada como el detalle de los pedidos de jornadas anteriores.

* **Protección de Administración:** El vaciado o resguardo del historial de pedidos requiere contraseña de administrador (`1234`).

* **Diseño 100% Responsivo:** Adaptado para su uso en computadoras de escritorio, tablets y smartphones.

## 🛠️ Tecnologías Utilizadas

* **HTML5:** Estructuración semántica de la interfaz web.

* **CSS3:** Paleta de colores personalizada, estilos de marca y adaptaciones dinámicas.

* **Bootstrap 5:** Sistema de grillas responsivo, utilidades de diseño e iconografía (Bootstrap Icons).

* **JavaScript (ES6+):** Lógica funcional pura (manipulación del DOM, filtros de arreglos y eventos).

* **LocalStorage API:** Persistencia local de datos de sesión y pedidos.

## 🎨 Paleta de Colores e Identidad Visual

| Elemento | Color | Código HEX | 
| ----- | ----- | ----- | 
| **Color Principal / Marca** | Marrón | `#4E342E` | 
| **Color Secundario / Fondo Login** | Marrón Oscuro | `#3D2723` | 
| **Acentos y Botones Principales** | Dorado | `#FBC02D` | 
| **Entregados y Badges** | Verde Oliva | `#6B7A2A` | 
| **Fondo General** | Crema | `#FFF8E7` | 

## 🚀 Instalación y Uso

No requiere instalación de servidores ni paquetes adicionales.

1. **Clonar o descargar el repositorio:**

   ```
   git clone https://github.com/tu-usuario/la-previa-pedidos.git
   
   ```

2. **Abrir el proyecto:**
   Navega a la carpeta del proyecto y abre el archivo `index.html` en tu navegador de preferencia.

### Credenciales de Acceso (Demostración)

* **Usuario:** `admin`

* **Contraseña:** `1234`

## 📁 Estructura del Archivo

```
laprevia-gestion/
├── views
    └── index.html         # Estructura semántica de la aplicación
├── public/
│   └── img
    └──css
       └──styles.css       # Estilos personalizados de la marca y ajustes responsive
├── app.js                 # Lógica de negocio, validaciones, gestión de fechas y LocalStorage
└── README.md              # Documentación del proyecto

```

## 📝 Licencia

Este proyecto fue desarrollado con fines educativos y de aplicación comercial directa. Libre para su uso y modificación.