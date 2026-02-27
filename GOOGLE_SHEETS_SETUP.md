# Configuración de Google Sheets para RSVP

Esta guía te explica cómo conectar el formulario de confirmación con una hoja de cálculo de Google Sheets para guardar las respuestas de los invitados.

## Opción 1: Google Apps Script (Recomendada - Gratuita)

### Paso 1: Crear la hoja de Google Sheets

1. Ve a [Google Sheets](https://sheets.google.com) y crea una nueva hoja de cálculo
2. Nombra la hoja (ej: "Baby Shower - Confirmaciones")
3. En la primera fila, agrega estos encabezados de columna:
   - A1: `Fecha`
   - B1: `Nombre`
   - C1: `Respuesta`

### Paso 2: Crear el script de Apps Script

1. En tu hoja de Google Sheets, ve a **Extensiones** → **Apps Script**
2. Elimina el código predeterminado y pega el siguiente código:

```javascript
function doPost(e) {
  // Configurar CORS
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST',
    'Access-Control-Allow-Headers': 'Content-Type'
  };
  
  try {
    // Obtener datos del POST
    const data = JSON.parse(e.postData.contents);
    
    // Abrir la hoja de cálculo
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    // Agregar fila con los datos
    sheet.appendRow([
      new Date(data.fecha),
      data.nombre,
      data.respuesta
    ]);
    
    // Responder con éxito
    return ContentService
      .createTextOutput(JSON.stringify({ success: true, message: 'Datos guardados correctamente' }))
      .setMimeType(ContentService.MimeType.JSON)
      .setHeaders(headers);
      
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON)
      .setHeaders(headers);
  }
}

// Función para manejar solicitudes OPTIONS (CORS preflight)
function doOptions(e) {
  return ContentService
    .createTextOutput('')
    .setHeaders({
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
}
```

3. Guarda el proyecto (Ctrl+S o Cmd+S) y dale un nombre (ej: "BabyShowerRSVP")

### Paso 3: Desplegar como Web App

1. Haz clic en **Desplegar** → **Nuevo despliegue**
2. En "Tipo", selecciona **Aplicación web**
3. Configura:
   - **Descripción**: "Baby Shower RSVP Form"
   - **Ejecutar como**: Yo
   - **Acceso**: Cualquiera
4. Haz clic en **Desplegar**
5. Autoriza los permisos cuando se te solicite
6. Copia la **URL de la aplicación web** que se genera

### Paso 4: Configurar el formulario

1. Abre el archivo `src/sections/ConfirmacionSection.tsx`
2. Busca la línea: `const GOOGLE_SCRIPT_URL = 'TU_URL_DE_GOOGLE_APPS_SCRIPT';`
3. Reemplaza `'TU_URL_DE_GOOGLE_APPS_SCRIPT'` con la URL que copiaste

Ejemplo:
```typescript
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbx.../exec';
```

4. Guarda el archivo y reconstruye el proyecto

---

## Opción 2: SheetDB (Más fácil - Pago/Gratuito limitado)

### Paso 1: Preparar Google Sheets

1. Crea una hoja de Google Sheets con los encabezados:
   - A1: `fecha`
   - B1: `nombre`
   - C1: `respuesta`

2. Comparte la hoja: **Compartir** → **Cambiar a cualquiera con el enlace** → **Editor**

### Paso 2: Crear cuenta en SheetDB

1. Ve a [SheetDB.io](https://sheetdb.io/)
2. Crea una cuenta gratuita
3. Haz clic en **Create new API**
4. Pega la URL de tu Google Sheet
5. Copia tu **API Endpoint URL**

### Paso 3: Configurar el formulario

1. Abre `src/sections/ConfirmacionSection.tsx`
2. Comenta la línea de Google Apps Script y descomenta la de SheetDB:

```typescript
// const GOOGLE_SCRIPT_URL = '...';
const SHEETDB_URL = 'https://sheetdb.io/api/v1/TU_API_KEY';
```

3. Luego cambia el fetch para usar SheetDB:

```typescript
const response = await fetch(SHEETDB_URL, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    data: [{
      fecha: data.fecha,
      nombre: data.nombre,
      respuesta: data.respuesta
    }]
  }),
});
```

---

## Verificación

Después de configurar, prueba el formulario:

1. Abre tu página web
2. Completa el formulario con un nombre de prueba
3. Selecciona una respuesta
4. Haz clic en "Confirmar asistencia"
5. Verifica que los datos aparezcan en tu Google Sheet

## Solución de problemas

### Error de CORS
Si ves errores de CORS en la consola:
- Asegúrate de que el script de Apps Script tenga las cabeceras CORS configuradas
- Verifica que la URL del script sea correcta

### Datos no se guardan
- Revisa la consola del navegador (F12) para ver errores
- Verifica que la hoja de cálculo tenga permisos correctos
- Asegúrate de que los encabezados de columna coincidan exactamente

### El botón se queda cargando
- Esto indica un error en el envío
- Revisa la consola para ver el error específico
- Verifica tu conexión a internet
