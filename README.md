# Calculadora de Intereses Tributarios Pro (Argentina)

Aplicación web interactiva (Single Page Application) de última generación, diseñada para liquidar de manera precisa intereses resarcitorios nacionales y provinciales bajo la normativa fiscal de la República Argentina.

## Características

- **Ámbito Nacional y Provincial:** Soporte completo para Nación (ARCA - ex AFIP) y las 24 jurisdicciones provinciales de Argentina (23 provincias + CABA).
- **Base de Datos Histórica Integrada:** Contiene las tasas históricas oficiales desde 2011 para Nación (ARCA), y desde 2020 para Buenos Aires (ARBA) y CABA (AGIP).
- **Base de Datos Dinámica y Persistente:** Permite modificar, eliminar o agregar nuevos tramos de tasas impositivas desde la propia interfaz web, almacenándose en el navegador del usuario de manera permanente mediante `localStorage`.
- **Motor de División de Tramos:** Subdivide automáticamente los períodos de mora de forma exacta (incluyendo años bisiestos) aplicando a cada sub-período la tasa correspondiente.
- **Hoja de Estilos de Impresión Profesional:** Optimizada mediante CSS (`@media print`) para imprimir la liquidación de deuda de forma limpia, sin barras de navegación, menús de edición ni cabeceras web, ideal para adjuntar a expedientes o enviar a clientes.
- **Fase Futura Preparada:** La arquitectura y la interfaz ya cuentan con la sección e inputs para Intereses Punitorios (incluyendo campo de "Fecha de Demanda").

## Cómo ejecutar

Al ser una aplicación web estática pura (HTML5, CSS3, ES6), no requiere instalación de dependencias ni servidores de backend:
1. Descarga el código.
2. Haz doble clic en el archivo `index.html` para abrirlo directamente en cualquier navegador moderno.

## Despliegue en Vercel

Esta aplicación está completamente optimizada para ser desplegada en **Vercel** en menos de 1 minuto y de forma 100% gratuita:
1. Inicia sesión en tu cuenta de Vercel.
2. Haz clic en **Add New...** -> **Project**.
3. Conecta tu cuenta de GitHub e importa este repositorio (`intereses-tributarios`).
4. Haz clic en **Deploy** sin modificar ninguna configuración. Vercel detectará el sitio estático y creará tu enlace web de inmediato.
