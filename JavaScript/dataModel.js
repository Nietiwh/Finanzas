/**
 * ============================================
 * MODELADO DE DATOS - ARQUITECTURA
 * ============================================
 * Este archivo define la estructura de datos
 * y el esquema completo de la aplicación.
 */

// ==================== ESTRUCTURA DE DATOS ====================

/**
 * USUARIO
 * {
 *   id: string (timestamp),
 *   nombre: string,
 *   email: string (único),
 *   contraseña: string (hasheada en producción),
 *   rol: 'usuario' | 'admin',
 *   presupuestoMensual: number,
 *   fechaRegistro: string (YYYY-MM-DD),
 *   activo: boolean
 * }
 */

/**
 * CATEGORÍA
 * {
 *   id: string (timestamp),
 *   usuarioId: string,
 *   nombre: string,
 *   tipo: 'ingreso' | 'gasto',
 *   color: string (hex),
 *   icono: string,
 *   personalizada: boolean
 * }
 */

/**
 * MOVIMIENTO FINANCIERO
 * {
 *   id: string (timestamp),
 *   usuarioId: string,
 *   categoriaId: string,
 *   tipo: 'ingreso' | 'gasto',
 *   cantidad: number,
 *   descripcion: string,
 *   fecha: string (YYYY-MM-DD),
 *   nota: string,
 *   comprobante: string (URL o base64),
 *   fechaCreacion: string (ISO),
 *   fechaModificacion: string (ISO)
 * }
 */

/**
 * SESIÓN
 * {
 *   usuarioActualId: string,
 *   usuarioActualRol: 'usuario' | 'admin',
 *   token: string (simulado),
 *   fechaLogin: string (ISO)
 * }
 */

// ==================== ESTRUCTURA DE LOCALSTORAGE ====================

const STORAGE_KEYS = {
  USUARIOS: 'app_usuarios',
  MOVIMIENTOS: 'app_movimientos',
  CATEGORIAS: 'app_categorias',
  SESION: 'app_sesion',
  CONFIGURACION: 'app_configuracion'
};

// ==================== CATEGORÍAS PREDETERMINADAS ====================

const CATEGORIAS_PREDETERMINADAS = {
  ingreso: [
    { nombre: 'Salario', icono: '💼', color: '#28a745' },
    { nombre: 'Freelance', icono: '💻', color: '#17a2b8' },
    { nombre: 'Inversiones', icono: '📈', color: '#007bff' },
    { nombre: 'Bonus', icono: '🎁', color: '#ffc107' },
    { nombre: 'Otros Ingresos', icono: '💰', color: '#6f42c1' }
  ],
  gasto: [
    { nombre: 'Alimentación', icono: '🍔', color: '#dc3545' },
    { nombre: 'Transporte', icono: '🚗', color: '#fd7e14' },
    { nombre: 'Vivienda', icono: '🏠', color: '#6c757d' },
    { nombre: 'Entretenimiento', icono: '🎮', color: '#e83e8c' },
    { nombre: 'Servicios', icono: '💡', color: '#20c997' },
    { nombre: 'Salud', icono: '⚕️', color: '#dc3545' },
    { nombre: 'Educación', icono: '📚', color: '#0d6efd' },
    { nombre: 'Otros Gastos', icono: '❓', color: '#6c757d' }
  ]
};

// ==================== VALIDACIONES ====================

const VALIDACIONES = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  CONTRASEÑA_MIN: 6,
  CANTIDAD_MIN: 0.01,
  NOMBRE_MIN: 2,
  NOMBRE_MAX: 50
};

// ==================== CONFIGURACIÓN ====================

const CONFIG = {
  MONEDA: '$',
  IDIOMA: 'es',
  FORMATO_FECHA: 'YYYY-MM-DD',
  ITEMS_POR_PAGINA: 10,
  RETENCION_DATOS_DIAS: 365
};

// ==================== EXPORTAR ====================

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    STORAGE_KEYS,
    CATEGORIAS_PREDETERMINADAS,
    VALIDACIONES,
    CONFIG
  };
}
