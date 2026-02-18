/**
 * ============================================
 * UTILIDADES Y FUNCIONES DE CÁLCULO
 * ============================================
 * Funciones helper para operaciones comunes,
 * validaciones y cálculos financieros.
 */

// ==================== UTILIDADES GENERALES ====================

const Utils = {
  /**
   * Genera un ID único basado en timestamp
   */
  generarID: () => `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,

  /**
   * Obtiene la fecha actual en formato YYYY-MM-DD
   */
  obtenerFechaHoy: () => new Date().toISOString().split('T')[0],

  /**
   * Obtiene la fecha actual en formato ISO
   */
  obtenerFechaActualISO: () => new Date().toISOString(),

  /**
   * Formatea una cantidad monetaria
   */
  formatearMoneda: (cantidad, moneda = '$') => {
    return `${moneda}${parseFloat(cantidad).toFixed(2)}`;
  },

  /**
   * Valida un email
   */
  validarEmail: (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  },

  /**
   * Valida una contraseña
   */
  validarContraseña: (contraseña) => contraseña.length >= 6,

  /**
   * Hashea una contraseña de forma simple (simulación)
   */
  hashearContraseña: (contraseña) => {
    let hash = 0;
    for (let i = 0; i < contraseña.length; i++) {
      const char = contraseña.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  },

  /**
   * Compara contraseñas
   */
  compararContraseñas: (contraseña, hash) => {
    return Utils.hashearContraseña(contraseña) === hash;
  },

  /**
   * Ordena un array de objetos por propiedad
   */
  ordenar: (array, propiedad, ascendente = true) => {
    return [...array].sort((a, b) => {
      if (ascendente) {
        return a[propiedad] > b[propiedad] ? 1 : -1;
      } else {
        return a[propiedad] < b[propiedad] ? 1 : -1;
      }
    });
  },

  /**
   * Filtra array por múltiples criterios
   */
  filtrar: (array, criterios) => {
    return array.filter(item => {
      return Object.entries(criterios).every(([key, value]) => {
        if (value === null || value === undefined) return true;
        return item[key] === value;
      });
    });
  },

  /**
   * Busca en texto (case-insensitive)
   */
  buscar: (array, texto, campos) => {
    const busqueda = texto.toLowerCase();
    return array.filter(item =>
      campos.some(campo => 
        String(item[campo]).toLowerCase().includes(busqueda)
      )
    );
  },

  /**
   * Obtiene diferencia entre dos fechas en días
   */
  diferenciaDias: (fecha1, fecha2) => {
    const d1 = new Date(fecha1);
    const d2 = new Date(fecha2);
    const diferencia = Math.abs(d2 - d1);
    return Math.ceil(diferencia / (1000 * 60 * 60 * 24));
  },

  /**
   * Formatea fecha a string legible
   */
  formatearFecha: (fecha, idioma = 'es') => {
    const opciones = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return new Date(fecha).toLocaleDateString(idioma, opciones);
  }
};

// ==================== FUNCIONES DE CÁLCULO FINANCIERO ====================

const Calculos = {
  /**
   * Calcula el balance total (ingresos - gastos)
   */
  calcularBalance: (movimientos) => {
    if (!Array.isArray(movimientos)) return 0;
    
    const ingresos = movimientos
      .filter(m => m.tipo === 'ingreso')
      .reduce((sum, m) => sum + parseFloat(m.cantidad), 0);
    
    const gastos = movimientos
      .filter(m => m.tipo === 'gasto')
      .reduce((sum, m) => sum + parseFloat(m.cantidad), 0);
    
    return parseFloat((ingresos - gastos).toFixed(2));
  },

  /**
   * Calcula total de ingresos
   */
  calcularTotalIngresos: (movimientos) => {
    if (!Array.isArray(movimientos)) return 0;
    return parseFloat(
      movimientos
        .filter(m => m.tipo === 'ingreso')
        .reduce((sum, m) => sum + parseFloat(m.cantidad), 0)
        .toFixed(2)
    );
  },

  /**
   * Calcula total de gastos
   */
  calcularTotalGastos: (movimientos) => {
    if (!Array.isArray(movimientos)) return 0;
    return parseFloat(
      movimientos
        .filter(m => m.tipo === 'gasto')
        .reduce((sum, m) => sum + parseFloat(m.cantidad), 0)
        .toFixed(2)
    );
  },

  /**
   * Calcula gasto por categoría
   */
  gastosPorCategoria: (movimientos) => {
    if (!Array.isArray(movimientos)) return {};
    
    return movimientos
      .filter(m => m.tipo === 'gasto')
      .reduce((acc, m) => {
        acc[m.categoriaId] = (acc[m.categoriaId] || 0) + parseFloat(m.cantidad);
        return acc;
      }, {});
  },

  /**
   * Calcula ingresos por categoría
   */
  ingresosPorCategoria: (movimientos) => {
    if (!Array.isArray(movimientos)) return {};
    
    return movimientos
      .filter(m => m.tipo === 'ingreso')
      .reduce((acc, m) => {
        acc[m.categoriaId] = (acc[m.categoriaId] || 0) + parseFloat(m.cantidad);
        return acc;
      }, {});
  },

  /**
   * Calcula si hay sobrepresupuesto
   */
  verificarSobrepresupuesto: (gastoMensual, presupuesto) => {
    return gastoMensual > presupuesto;
  },

  /**
   * Calcula porcentaje de presupuesto usado
   */
  porcentajePresupuesto: (gastoMensual, presupuesto) => {
    if (presupuesto === 0) return 0;
    return parseFloat((((gastoMensual / presupuesto) * 100).toFixed(2)));
  },

  /**
   * Calcula movimientos del mes actual
   */
  movimientosDelMes: (movimientos, fecha = null) => {
    const hoy = fecha || Utils.obtenerFechaHoy();
    const [año, mes] = hoy.split('-');
    
    return movimientos.filter(m => {
      const [mAño, mMes] = m.fecha.split('-');
      return mAño === año && mMes === mes;
    });
  },

  /**
   * Calcula promedio de gastos por día en el período
   */
  promedioGastoPorDia: (movimientos, fechaInicio, fechaFin) => {
    const filtrados = movimientos.filter(m => 
      m.tipo === 'gasto' && m.fecha >= fechaInicio && m.fecha <= fechaFin
    );
    
    const totalGastos = filtrados.reduce((sum, m) => sum + parseFloat(m.cantidad), 0);
    const días = Utils.diferenciaDias(fechaInicio, fechaFin) + 1;
    
    return parseFloat((totalGastos / días).toFixed(2));
  },

  /**
   * Proyecta gasto mensual basado en días transcurridos
   */
  proyeccionGastoMensual: (movimientos, hoy = null) => {
    const fecha = hoy || Utils.obtenerFechaHoy();
    const [año, mes] = fecha.split('-');
    
    const movimientosMes = movimientos.filter(m => {
      const [mAño, mMes] = m.fecha.split('-');
      return mAño === año && mMes === mes && m.tipo === 'gasto';
    });
    
    const diaActual = parseInt(fecha.split('-')[2]);
    const gastoActual = movimientosMes.reduce((sum, m) => sum + parseFloat(m.cantidad), 0);
    
    return parseFloat((gastoActual * (30 / diaActual)).toFixed(2));
  }
};

// ==================== VALIDADORES ====================

const Validadores = {
  /**
   * Valida estructura de usuario
   */
  validarUsuario: (usuario) => {
    const errores = [];
    
    if (!usuario.nombre || usuario.nombre.length < 2) 
      errores.push('Nombre inválido');
    if (!Utils.validarEmail(usuario.email)) 
      errores.push('Email inválido');
    if (!Utils.validarContraseña(usuario.contraseña)) 
      errores.push('Contraseña muy corta');
    if (usuario.presupuestoMensual < 0) 
      errores.push('Presupuesto inválido');
    
    return { valido: errores.length === 0, errores };
  },

  /**
   * Valida estructura de movimiento
   */
  validarMovimiento: (movimiento) => {
    const errores = [];
    
    if (!['ingreso', 'gasto'].includes(movimiento.tipo))
      errores.push('Tipo inválido');
    if (movimiento.cantidad <= 0)
      errores.push('Cantidad debe ser mayor a 0');
    if (!movimiento.descripcion || movimiento.descripcion.length < 2)
      errores.push('Descripción inválida');
    if (!movimiento.fecha)
      errores.push('Fecha requerida');
    
    return { valido: errores.length === 0, errores };
  },

  /**
   * Valida estructura de categoría
   */
  validarCategoria: (categoria) => {
    const errores = [];
    
    if (!['ingreso', 'gasto'].includes(categoria.tipo))
      errores.push('Tipo inválido');
    if (!categoria.nombre || categoria.nombre.length < 2)
      errores.push('Nombre inválido');
    
    return { valido: errores.length === 0, errores };
  }
};

// ==================== ALMACENAMIENTO LOCAL ====================

const StorageUtils = {
  /**
   * Guarda datos en localStorage
   */
  guardar: (clave, datos) => {
    try {
      localStorage.setItem(clave, JSON.stringify(datos));
      return true;
    } catch (error) {
      console.error('Error guardando en localStorage:', error);
      return false;
    }
  },

  /**
   * Obtiene datos de localStorage
   */
  obtener: (clave, porDefecto = null) => {
    try {
      const datos = localStorage.getItem(clave);
      return datos ? JSON.parse(datos) : porDefecto;
    } catch (error) {
      console.error('Error obteniendo de localStorage:', error);
      return porDefecto;
    }
  },

  /**
   * Elimina datos de localStorage
   */
  eliminar: (clave) => {
    try {
      localStorage.removeItem(clave);
      return true;
    } catch (error) {
      console.error('Error eliminando de localStorage:', error);
      return false;
    }
  },

  /**
   * Limpia todo el localStorage de la app
   */
  limpiarTodo: () => {
    Object.values(STORAGE_KEYS).forEach(clave => {
      StorageUtils.eliminar(clave);
    });
  },

  /**
   * Exporta datos a JSON
   */
  exportarJSON: (datos, nombreArchivo = 'datos.json') => {
    const json = JSON.stringify(datos, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = nombreArchivo;
    link.click();
    URL.revokeObjectURL(url);
  },

  /**
   * Importa datos desde JSON
   */
  importarJSON: (archivo) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const datos = JSON.parse(e.target.result);
          resolve(datos);
        } catch (error) {
          reject('Archivo JSON inválido');
        }
      };
      reader.onerror = () => reject('Error al leer archivo');
      reader.readAsText(archivo);
    });
  }
};

// ==================== EXPORTAR ====================

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    Utils,
    Calculos,
    Validadores,
    StorageUtils
  };
}
