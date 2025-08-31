# 🌍 MCP Weather Server

Este proyecto implementa un **MCP (Model Context Protocol) Server** para consultar el clima de cualquier ciudad del mundo usando datos de [Open-Meteo](https://open-meteo.com/) y [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api).

El servidor expone herramientas MCP que permiten:
- 🔎 Buscar la localización de una ciudad mediante **Geocoding API**.
- 🌡️ Obtener el **clima actual**.
- 🗺️ Manejar búsquedas ambiguas de ciudades (ej: *San Andrés* en Colombia vs Spain).

---

## 🚀 Requisitos

- [Node.js](https://nodejs.org/) (v18+ recomendado)
- [pnpm](https://pnpm.io/) como gestor de dependencias

---

## 📦 Instalación

Clona este repositorio e instala las dependencias:

```bash
pnpm install
```


## ▶️ Ejecución

### Modo normal
Para iniciar el servidor:

```bash
npx -y tsx .\main.ts
```

### 🐞 Modo depuración (Inspector MCP)
Si quieres inspeccionar la comunicación MCP (ideal para debug), usa:

```bash
npx -y @modelcontextprotocol/inspector npx -y tsx .\main.ts
```
Esto abrirá una interfaz de inspección donde podrás ver todas las requests/responses MCP.


## ⚙️ Funcionamiento

1. El servidor recibe el nombre de una ciudad.
2. Realiza una consulta a un servicio de geocodificación para obtener las coordenadas (latitud y longitud).
3. Selecciona la primera coincidencia devuelta por el servicio:
4. Con las coordenadas obtenidas, consulta a Open-Meteo para obtener el clima.
5. Devuelve un objeto JSON con la información meteorológica actual.


## 🛠️ Desarrollo

- El servidor escribe logs de depuración (ej. URLs construidas para geocoding) en archivos `.log`, para no interferir con STDIO.
- La selección de ciudades en el proceso de geocoding también se loguea, de forma que puedas validar qué resultado se está usando.


## 📜 Notas

- El servidor utiliza `STDIO` para comunicarse, por lo que no debe imprimir nada en consola. Todos los logs se guardan en archivos `.log`.
- Si buscas "San Andrés", es probable que se seleccione automáticamente San Andrés, Colombia, ya que suele aparecer como la primera coincidencia en el geocodificador.

Para mayor precisión, incluye el país en la búsqueda:
  - `"San Andrés, Colombia"`
  - `"San Andrés, Spain"`
