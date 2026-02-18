# Sistema de Administración Financiera 💼

## Descripción

Aplicación web profesional para administrar ingresos, gastos, categorías personalizadas, presupuestos y generar reportes financieros. 

**Stack tecnológico:**
- HTML5
- CSS3 + Bootstrap 5
- JavaScript Vanilla
- localStorage (Almacenamiento persistente)

## Características Principales

### ✅ Sistema de Autenticación
- Registro de nuevos usuarios
- Inicio de sesión seguro
- Dos roles: **Usuario** y **Administrador Financiero**
- Contraseñas hasheadas (simulación)

### ✅ Gestión de Movimientos (CRUD Completo)
- Crear ingresos y gastos
- Editar movimientos existentes
- Eliminar movimientos
- Buscar y filtrar por descripción o categoría
- Visualización de últimos movimientos en dashboard

### ✅ Categorías Personalizadas
- Categorías predeterminadas por tipo (ingreso/gasto)
- Crear nuevas categorías personalizadas
- Editar categorías personalizadas
- Eliminar categorías (sin movimientos asociados)
- Icono y color para cada categoría

### ✅ Estadísticas en Vivo
- Total de ingresos del mes
- Total de gastos del mes
- Balance general
- Presupuesto mensual asignado
- Gráfico de gastos por categoría (Chart.js)

### ✅ Filtros Dinámicos
- Búsqueda en tiempo real
- Filtro por tipo (ingreso/gasto)
- Filtro por categoría
- Filtro por rango de fechas

### ✅ Presupuestos y Control
- Definir presupuesto mensual
- Monitoreo de gastos vs presupuesto
- Alertas de sobrepresupuesto
- Indicadores visuales de progreso

### ✅ Reportes
- Resumen mensual (ingresos, gastos, balance)
- Histórico de últimos 12 meses
- Exportación de datos en JSON
- Gráficos y estadísticas

### ✅ Panel de Administrador
- Visualizar todos los usuarios del sistema
- Identificar usuarios con sobrepresupuesto
- Ver detalles de cada usuario
- Reportes generales

### ✅ Persistencia
- Almacenamiento en localStorage
- Datos persistentes entre sesiones
- Exportación de datos personales
- Sesiones de usuario mantenidas

## Estructura de Archivos

```
FINANZAS/
├── HTML/
│   ├── index_nuevo.html          # Interfaz principal (usar esta)
│   └── index.html                # Archivo antiguo (no usar)
├── JavaScript/
│   ├── dataModel.js              # Estructura de datos y configuración
│   ├── utils.js                  # Funciones de utilidad
│   ├── storageManager.js         # Gestor de localStorage
│   ├── app.js                    # Lógica principal
│   └── localStorage.js           # Archivo antiguo (no usar)
├── Styles/
│   ├── style_nuevo.css           # Estilos nuevos (usar este)
│   └── style.css                 # Estilos antiguos (no usar)
└── Img/
    └── (carpeta para imágenes)
```

## Cómo Usar

### 1. Abrir la Aplicación

Abre el archivo `HTML/index_nuevo.html` en tu navegador web.

### 2. Crear una Cuenta

- Click en "¿No tengo cuenta? Registrarse"
- Completa el formulario con:
  - Nombre completo
  - Email (único)
  - Contraseña (mínimo 6 caracteres)
  - Presupuesto mensual inicial

### 3. Iniciar Sesión

- Ingresa tu email y contraseña
- Click en "Acceder"

### 4. Dashboard

Visualizarás:
- Estadísticas principales (ingresos, gastos, balance)
- Últimos movimientos
- Gráfico de gastos por categoría

### 5. Agregar Movimientos

- Ve a la pestaña "Movimientos"
- Selecciona tipo (ingreso/gasto)
- Elige categoría
- Ingresa cantidad, descripción y fecha
- Click en "Agregar"

### 6. Crear Categorías Personalizadas

- Ve a la pestaña "Categorías"
- Completa el formulario con:
  - Nombre de la categoría
  - Tipo (ingreso/gasto)
  - Emoji/icono
  - Color
- Click en "Crear"

### 7. Monitorear Presupuesto

- Los gastos del mes aparecen en las estadísticas
- Si excedes el presupuesto, recibirás una alerta
- Puedes actualizar el presupuesto en "Reportes"

### 8. Exportar Datos

- Ve a "Reportes"
- Click en "Descargar JSON"
- Los datos se descargarán en formato JSON

### 9. Panel Admin

Si eres administrador:
- Puedes ver todos los usuarios del sistema
- Identificar usuarios con sobrepresupuesto
- Ver detalles de cada usuario

## Estructura de Datos

### Usuario
```javascript
{
  id: string,
  nombre: string,
  email: string (único),
  contraseña: string (hasheada),
  rol: 'usuario' | 'admin',
  presupuestoMensual: number,
  fechaRegistro: string (YYYY-MM-DD),
  activo: boolean
}
```

### Movimiento
```javascript
{
  id: string,
  usuarioId: string,
  categoriaId: string,
  tipo: 'ingreso' | 'gasto',
  cantidad: number,
  descripcion: string,
  fecha: string (YYYY-MM-DD),
  nota: string,
  fechaCreacion: string (ISO),
  fechaModificacion: string (ISO)
}
```

### Categoría
```javascript
{
  id: string,
  usuarioId: string,
  nombre: string,
  tipo: 'ingreso' | 'gasto',
  icono: string (emoji),
  color: string (hex),
  personalizada: boolean
}
```

## Categorías Predeterminadas

### Ingresos
- 💼 Salario
- 💻 Freelance
- 📈 Inversiones
- 🎁 Bonus
- 💰 Otros Ingresos

### Gastos
- 🍔 Alimentación
- 🚗 Transporte
- 🏠 Vivienda
- 🎮 Entretenimiento
- 💡 Servicios
- ⚕️ Salud
- 📚 Educación
- ❓ Otros Gastos

## Funciones Principales

### Cálculos Financieros
- **Balance**: Ingresos totales - Gastos totales
- **Gastos por Categoría**: Suma de gastos agrupados
- **Presupuesto Usado**: (Gastos del mes / Presupuesto) * 100
- **Proyección**: Pronóstico de gasto mensual basado en días transcurridos

### Validaciones
- Email único y válido
- Contraseña mínimo 6 caracteres
- Cantidad debe ser > 0
- Categoría requerida para cada movimiento
- Fecha dentro del formato correcto

### Filtrado y Búsqueda
- Búsqueda en tiempo real
- Filtro por tipo de movimiento
- Filtro por categoría
- Ordenamiento por fecha (descendente)

## Storage

Todos los datos se guardan en `localStorage` bajo estas claves:
- `app_usuarios`: Información de usuarios
- `app_movimientos`: Todos los movimientos
- `app_categorias`: Todas las categorías
- `app_sesion`: Sesión actual del usuario

## Notas Técnicas

### Seguridad (Simulada)
- Las contraseñas se hashean usando un algoritmo simple (para demostración)
- En producción, usar bcrypt o similar
- Implementar autenticación backend

### Limitaciones
- Sin backend real
- Sin validación backend
- Datos públicos en localStorage
- Sin encriptación

### Mejoras Futuras
- Backend con Node.js/Express
- Base de datos (MongoDB/PostgreSQL)
- Autenticación JWT
- Encriptación de datos
- API REST completo
- Móvil (React Native/Flutter)
- Sincronización en la nube

## Requisitos

- Navegador moderno (Chrome, Firefox, Safari, Edge)
- JavaScript habilitado
- localStorage habilitado

## Errores Comunes

### "Contraseña incorrecta"
- Verifica que la contraseña sea exacta
- Recuerda que es case-sensitive

### "Email ya registrado"
- Usa un email diferente
- O inicia sesión si ya tienes cuenta

### "No hay movimientos"
- Agrega tu primer movimiento en la pestaña "Movimientos"
- Espera a que cargue

### Los datos se borran
- Los datos se guardan en localStorage
- Si limpias el cache o usas modo incógnito, se pierden
- Exporta regularmente tus datos

## Soporte

Para reportar errores o sugerencias, documenta:
1. Qué intentabas hacer
2. Qué error recibiste
3. Pasos para reproducir
4. Navegador y SO

---

**Versión:** 1.0  
**Última actualización:** Febrero 2026  
**Desarrollador:** Sistema de Finanzas  
