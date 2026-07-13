# Ruta IA · Plan autodidacta

Guía web interactiva para aprender Inteligencia Artificial **desde cero hasta un nivel avanzado**, pensada tanto para personas **sin experiencia técnica** como para **desarrolladores/as**.

El hilo conductor: pasar de *pedirle cosas al chat y esperar a ver qué sale* a **dirigir la IA como un profesional** y, finalmente, **construir con ella**.

## Qué incluye

- **16 módulos en 6 fases**, de los fundamentos a lo avanzado.
- **Dos niveles de lectura** en cada tema:
  - **● Para todos** — la idea en palabras simples, con analogías y ejemplos de la vida real.
  - **◆ Para quien programa** — la capa técnica con código real (Python).
- **Ejercicios** con solución desplegable en cada módulo (práctica de recuperación).
- **5 proyectos prácticos**: incorporar un LLM por API, crear un MCP, crear una skill, crear un agente y un proyecto integrador.
- **Seguimiento de progreso** guardado en el navegador (localStorage), buscador y filtro por fase.

## Las 6 fases

| Fase | Tema |
|------|------|
| 0 | Fundamentos y mentalidad |
| 1 | Prompting y criterio |
| 2 | IA para desarrolladores |
| 3 | Construir con la API |
| 4 | Extender la IA: MCP, Skills y Agentes |
| 5 | Costos, ética y criterio |

## Cómo usarla

Es un sitio estático, sin dependencias. Abrí `index.html` en el navegador.

```bash
git clone https://github.com/FranBudde/guia-IA.git
cd guia-IA
# abrí index.html en tu navegador
```

## Estructura

```
index.html    Contenido y estructura de la guía
styles.css    Diseño (tema claro editorial, responsive, accesible)
script.js     Progreso, búsqueda, filtros y acordeones (sin dependencias)
```

## Diseño

Tema claro tipo *syllabus* editorial, responsive (móvil, tablet y escritorio), con foco en accesibilidad (contraste, foco visible, `prefers-reduced-motion`) y una versión imprimible/PDF.

---

Tu progreso se guarda solo en tu navegador. Nada se envía a ningún servidor.
