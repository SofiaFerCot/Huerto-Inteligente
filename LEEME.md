# Huerto Inteligente: la app

App web instalable en el móvil (PWA). Cada persona de la casa cuida de sus plantas y ve si necesitan agua, luz o cambiar de sitio.

## Qué hace

- **Bienvenida:** la primera vez pregunta tu nombre; después abre con «Hola, …».
- **Mis plantas / La casa:** tus plantas y las de todos, con su estado.
- **Ficha de cada planta:** una frase sencilla («Tengo sed»), el agua en la tierra, la luz, la temperatura, la humedad del aire, un consejo, la última lectura, las alertas de Grafana y el enlace a las gráficas de Grafana.
- **Añadir y editar planta:** nombre, tipo de planta (cada tipo tiene sus rangos ideales), sensor y quién la cuida. Desde la ficha se puede **editar** o **quitar de la casa** (pide confirmación con un segundo toque).
- **Perfil:** tocando «Hola, …» arriba se cambian **tu nombre** y **tu icono** (8 dibujos) cuando quieras. Al cambiar el nombre, tus plantas y tu icono pasan al nombre nuevo para todos los del jardín. El perfil no se guarda en el móvil sino en el jardín: desde cualquier otro móvil se entra con el código del jardín y eligiendo tu nombre.
- **Compartir el código:** en el perfil, en Ajustes y al crear el jardín hay botones para **compartir** (abre WhatsApp, correo… en el móvil) o **copiar** el código.
- **Portada:** la app siempre empieza en la portada; si ya estás en un jardín, el botón principal te lleva a él. El botón «Portada» de arriba vuelve a ella.

## Conectar un sensor nuevo

Cada sensor es una placa ESP32-S3 con el mismo código, cambiando solo `ID_SENSOR` (por ejemplo, el número de alumno de quien lo monta) y el WiFi. En cuanto publica en `testtopic/Huerto_Inteligente`, aparece en *Añadir planta*, en la lista de sensores.

## Jardines

Al abrir la app por primera vez se elige **«Ya tengo un jardín»** (se escribe su código) o **«Crear un jardín nuevo»** (se le pone nombre y la app genera un código, por ejemplo `el-jardin-de-casa-4821`, para compartirlo con la familia). Dentro de un jardín cada persona elige quién es o entra como nueva con su icono. En *Ajustes → Tu jardín* está el código, el botón para **salir del jardín** y el de **borrarlo**.

Quien ya usaba la app antes queda en el jardín con código `uo295515`.

## Cómo funciona por dentro (todo por MQTT)

Cada jardín tiene su propio grupo de temas, a partir de su código. Añadir un jardín no requiere tocar el código de la app: solo cambia el prefijo de los temas.

| Tema | Quién publica | Qué lleva |
|---|---|---|
| `testtopic/Huerto_Inteligente` | El ESP32 | Las medidas de cada sensor (JSON con `id`) |
| `huerto_inteligente/<código>/info` | La app al crear el jardín (retenido) | El nombre del jardín |
| `huerto_inteligente/<código>/casa` | La app (retenido) | Las plantas del jardín y quién cuida cada una |
| `huerto_inteligente/<código>/tipos` | La app (retenido) | Los tipos de planta creados en ese jardín |
| `huerto_inteligente/<código>/personas` | La app (retenido) | El icono de cada persona |
| `huerto_inteligente/uo295515/alertas` | Grafana (punto de contacto MQTT) | Las alertas que saltan y se resuelven (se reparten por la etiqueta `sensor`) |

La app **no** guarda ni lee nada de InfluxDB: nunca pongas el token de InfluxDB en la app.

## 1. Probarla en el ordenador

Abre `index.html` con doble clic. Conecta sola al bróker `wss://broker.emqx.io:8084/mqtt` y te pregunta si ya tienes un jardín o quieres crear uno.

## 2. Publicarla gratis (GitHub Pages)

1. Crea una cuenta en github.com y un repositorio público, por ejemplo `huerto`.
2. **Add file → Upload files** y sube todos los archivos de esta carpeta.
3. **Settings → Pages:** rama `main`, carpeta `/ (root)`. Guarda.
4. En un par de minutos estará en `https://TU_USUARIO.github.io/huerto/`. Ese es el enlace para el profesor.

Instalar en el móvil: Android (Chrome) → menú ⋮ → *Instalar aplicación*. iPhone (Safari) → Compartir → *Añadir a pantalla de inicio*.

Si cambias algún archivo, sube `VERSION` en `sw.js` (por ejemplo `huerto-v2`) para que los móviles cojan la versión nueva.

## 3. Grafana Cloud

**Gráficas:** en tu panel, **Share → Share externally**, copia el enlace y pégalo en *Ajustes → Enlace del panel de Grafana*. Grafana Cloud no deja meter las gráficas dentro de otra web, así que la app muestra un botón que las abre.

**Alertas en la app:**
1. **Alerting → Contact points → + Add contact point** → integración **MQTT**.
2. Broker URL: `tcp://broker.emqx.io:1883`. Topic: `huerto_inteligente/uo295515/alertas`. Formato: JSON (el de por defecto).
3. Añade ese punto de contacto a tus reglas (junto al de Telegram).
4. Para que la alerta salga en la planta correcta, la regla tiene que llevar la etiqueta `sensor` (la consulta debe agrupar por el tag `sensor` de InfluxDB). Si no la lleva, la alerta sale en todas las plantas.

## 4. Sensores simulados

En *Ajustes* puedes activar dos sensores simulados (`simulado-1` y `simulado-2`). No vienen de ningún archivo: la propia app se inventa sus datos para enseñar una casa con varias plantas aunque solo haya un sensor real. No se publican en el bróker, solo existen en ese móvil y se marcan como «simulada».

## 5. Tipos de planta

La app trae seis tipos: Planta de interior (el de por defecto), Interior de sombra, Tropical, Aromática, Cactus o suculenta y General (los umbrales del ESP32). Los rangos de luz y temperatura salen de guías de servicios de extensión universitarios (U. Missouri, U. Minnesota, Iowa State, U. Maryland, Penn State, South Dakota State); cada tipo muestra su fuente en la pantalla *Tipos de planta*.

**Crear tipos nuevos:** en *Añadir → «Crea uno nuevo»* (o *Ajustes → Ver y crear tipos de planta*). Se indican los mínimos y máximos de agua en la tierra, luz y temperatura, y opcionalmente la fuente. Los tipos nuevos se publican como mensaje retenido en `huerto_inteligente/uo295515/tipos`, así que llegan a todos los móviles de la casa sin tocar el código.

La humedad del suelo no tiene un porcentaje universal (depende de la calibración del sensor). Para fijar el mínimo: riega, deja secar y mira qué porcentaje marca el sensor cuando los primeros 2,5 cm de tierra están secos.

## Limitaciones (para la memoria)

- El nombre no es un inicio de sesión: no protege nada. Basta para una casa.
- El bróker es público: cualquiera podría leer o cambiar la lista de la casa. En un sistema real, bróker con usuario y contraseña.
- Las gráficas propias de la app solo muestran las lecturas desde que se abrió; el historial completo está en Grafana.
- Si la app está cerrada cuando salta una alerta, no la ve; para eso están Telegram y el estado en directo de cada planta.
