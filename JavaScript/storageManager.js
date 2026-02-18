/**
 * GESTOR DE DATOS CON LOCALSTORAGE
 * Clase que maneja todas las operaciones de lectura/escritura
 */

class GestorDatos {
  constructor() {
    this.usuarios = StorageUtils.obtener(STORAGE_KEYS.USUARIOS, []);
    this.movimientos = StorageUtils.obtener(STORAGE_KEYS.MOVIMIENTOS, []);
    this.categorias = StorageUtils.obtener(STORAGE_KEYS.CATEGORIAS, []);
    this.sesion = StorageUtils.obtener(STORAGE_KEYS.SESION, null);
    
    this.inicializarCategoriasPredeterminadas();
  }

  inicializarCategoriasPredeterminadas() {
    if (this.categorias.length === 0) {
      const categoriasIniciales = [];
      
      Object.entries(CATEGORIAS_PREDETERMINADAS).forEach(([tipo, lista]) => {
        lista.forEach(cat => {
          categoriasIniciales.push({
            id: Utils.generarID(),
            usuarioId: 'sistema',
            nombre: cat.nombre,
            tipo: tipo,
            icono: cat.icono,
            color: cat.color,
            personalizada: false
          });
        });
      });
      
      this.categorias = categoriasIniciales;
      this.guardarCategorias();
    }
  }

  // ==================== USUARIOS ====================

  crearUsuario(datos) {
    const validacion = Validadores.validarUsuario(datos);
    if (!validacion.valido) {
      return { exito: false, errores: validacion.errores };
    }

    if (this.usuarios.some(u => u.email === datos.email)) {
      return { exito: false, errores: ['Email ya registrado'] };
    }

    const nuevoUsuario = {
      id: Utils.generarID(),
      nombre: datos.nombre,
      email: datos.email,
      contraseña: Utils.hashearContraseña(datos.contraseña),
      rol: 'usuario',
      presupuestoMensual: datos.presupuestoMensual || 0,
      fechaRegistro: Utils.obtenerFechaHoy(),
      activo: true
    };

    this.usuarios.push(nuevoUsuario);
    this.guardarUsuarios();
    this.crearCategoriasDelUsuario(nuevoUsuario.id);

    return { exito: true, usuario: nuevoUsuario };
  }

  autenticar(email, contraseña) {
    const usuario = this.usuarios.find(u => u.email === email && u.activo);
    
    if (!usuario) {
      return { exito: false, error: 'Usuario no encontrado' };
    }

    if (!Utils.compararContraseñas(contraseña, usuario.contraseña)) {
      return { exito: false, error: 'Contraseña incorrecta' };
    }

    this.sesion = {
      usuarioActualId: usuario.id,
      usuarioActualNombre: usuario.nombre,
      usuarioActualRol: usuario.rol,
      token: Utils.generarID(),
      fechaLogin: Utils.obtenerFechaActualISO()
    };

    this.guardarSesion();

    return { 
      exito: true, 
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        presupuestoMensual: usuario.presupuestoMensual
      }
    };
  }

  obtenerUsuario(usuarioId) {
    return this.usuarios.find(u => u.id === usuarioId);
  }

  actualizarUsuario(usuarioId, datos) {
    const usuario = this.obtenerUsuario(usuarioId);
    if (!usuario) return { exito: false, error: 'Usuario no encontrado' };

    if (datos.nombre) usuario.nombre = datos.nombre;
    if (datos.presupuestoMensual !== undefined) usuario.presupuestoMensual = datos.presupuestoMensual;
    
    usuario.fechaModificacion = Utils.obtenerFechaActualISO();

    this.guardarUsuarios();
    return { exito: true, usuario };
  }

  obtenerTodosUsuarios() {
    return this.usuarios.map(u => ({
      id: u.id,
      nombre: u.nombre,
      email: u.email,
      rol: u.rol,
      presupuestoMensual: u.presupuestoMensual,
      fechaRegistro: u.fechaRegistro,
      activo: u.activo
    }));
  }

  cerrarSesion() {
    this.sesion = null;
    this.guardarSesion();
  }

  obtenerSesion() {
    return this.sesion;
  }

  // ==================== CATEGORÍAS ====================

  crearCategoriasDelUsuario(usuarioId) {
    const nuevasCategorias = [];
    
    Object.entries(CATEGORIAS_PREDETERMINADAS).forEach(([tipo, lista]) => {
      lista.forEach(cat => {
        nuevasCategorias.push({
          id: Utils.generarID(),
          usuarioId: usuarioId,
          nombre: cat.nombre,
          tipo: tipo,
          icono: cat.icono,
          color: cat.color,
          personalizada: false
        });
      });
    });

    this.categorias.push(...nuevasCategorias);
    this.guardarCategorias();
  }

  obtenerCategoriasUsuario(usuarioId) {
    return this.categorias.filter(c => c.usuarioId === usuarioId);
  }

  obtenerCategoriasPorTipo(usuarioId, tipo) {
    return this.categorias.filter(c => c.usuarioId === usuarioId && c.tipo === tipo);
  }

  crearCategoria(usuarioId, datos) {
    const validacion = Validadores.validarCategoria(datos);
    if (!validacion.valido) {
      return { exito: false, errores: validacion.errores };
    }

    const nuevaCategoria = {
      id: Utils.generarID(),
      usuarioId: usuarioId,
      nombre: datos.nombre,
      tipo: datos.tipo,
      icono: datos.icono || '📂',
      color: datos.color || '#6c757d',
      personalizada: true
    };

    this.categorias.push(nuevaCategoria);
    this.guardarCategorias();

    return { exito: true, categoria: nuevaCategoria };
  }

  actualizarCategoria(categoriaId, datos) {
    const categoria = this.categorias.find(c => c.id === categoriaId);
    if (!categoria) return { exito: false, error: 'Categoría no encontrada' };
    if (!categoria.personalizada) return { exito: false, error: 'No puedes editar categorías predeterminadas' };

    if (datos.nombre) categoria.nombre = datos.nombre;
    if (datos.icono) categoria.icono = datos.icono;
    if (datos.color) categoria.color = datos.color;

    this.guardarCategorias();
    return { exito: true, categoria };
  }

  eliminarCategoria(categoriaId) {
    const categoria = this.categorias.find(c => c.id === categoriaId);
    if (!categoria) return { exito: false, error: 'Categoría no encontrada' };
    if (!categoria.personalizada) return { exito: false, error: 'No puedes eliminar categorías predeterminadas' };

    const movimientosAsociados = this.movimientos.filter(m => m.categoriaId === categoriaId);
    if (movimientosAsociados.length > 0) {
      return { exito: false, error: 'No puedes eliminar una categoría con movimientos' };
    }

    this.categorias = this.categorias.filter(c => c.id !== categoriaId);
    this.guardarCategorias();

    return { exito: true };
  }

  obtenerCategoria(categoriaId) {
    return this.categorias.find(c => c.id === categoriaId);
  }

  // ==================== MOVIMIENTOS ====================

  crearMovimiento(usuarioId, datos) {
    const validacion = Validadores.validarMovimiento(datos);
    if (!validacion.valido) {
      return { exito: false, errores: validacion.errores };
    }

    const categoria = this.categorias.find(c => 
      c.id === datos.categoriaId && 
      (c.usuarioId === usuarioId || c.usuarioId === 'sistema')
    );

    if (!categoria) {
      return { exito: false, errores: ['Categoría inválida'] };
    }

    const nuevoMovimiento = {
      id: Utils.generarID(),
      usuarioId: usuarioId,
      categoriaId: datos.categoriaId,
      tipo: datos.tipo,
      cantidad: parseFloat(datos.cantidad),
      descripcion: datos.descripcion,
      fecha: datos.fecha,
      nota: datos.nota || '',
      comprobante: datos.comprobante || null,
      fechaCreacion: Utils.obtenerFechaActualISO(),
      fechaModificacion: Utils.obtenerFechaActualISO()
    };

    this.movimientos.push(nuevoMovimiento);
    this.guardarMovimientos();

    return { exito: true, movimiento: nuevoMovimiento };
  }

  obtenerMovimientosUsuario(usuarioId, filtros = {}) {
    let movimientos = this.movimientos.filter(m => m.usuarioId === usuarioId);

    if (filtros.tipo) {
      movimientos = movimientos.filter(m => m.tipo === filtros.tipo);
    }
    if (filtros.categoriaId) {
      movimientos = movimientos.filter(m => m.categoriaId === filtros.categoriaId);
    }
    if (filtros.fechaInicio && filtros.fechaFin) {
      movimientos = movimientos.filter(m => 
        m.fecha >= filtros.fechaInicio && m.fecha <= filtros.fechaFin
      );
    }

    return Utils.ordenar(movimientos, 'fecha', false);
  }

  obtenerMovimiento(movimientoId) {
    return this.movimientos.find(m => m.id === movimientoId);
  }

  actualizarMovimiento(movimientoId, datos) {
    const movimiento = this.obtenerMovimiento(movimientoId);
    if (!movimiento) return { exito: false, error: 'Movimiento no encontrado' };

    if (datos.cantidad !== undefined) movimiento.cantidad = parseFloat(datos.cantidad);
    if (datos.descripcion) movimiento.descripcion = datos.descripcion;
    if (datos.fecha) movimiento.fecha = datos.fecha;
    if (datos.nota !== undefined) movimiento.nota = datos.nota;
    if (datos.categoriaId) movimiento.categoriaId = datos.categoriaId;

    movimiento.fechaModificacion = Utils.obtenerFechaActualISO();

    this.guardarMovimientos();
    return { exito: true, movimiento };
  }

  eliminarMovimiento(movimientoId) {
    const index = this.movimientos.findIndex(m => m.id === movimientoId);
    if (index === -1) return { exito: false, error: 'Movimiento no encontrado' };

    this.movimientos.splice(index, 1);
    this.guardarMovimientos();

    return { exito: true };
  }

  buscarMovimientos(usuarioId, texto) {
    const movimientos = this.movimientos.filter(m => m.usuarioId === usuarioId);
    return Utils.buscar(movimientos, texto, ['descripcion', 'nota']);
  }

  obtenerTodosMovimientos() {
    return this.movimientos;
  }

  // ==================== GUARDADO ====================

  guardarUsuarios() {
    StorageUtils.guardar(STORAGE_KEYS.USUARIOS, this.usuarios);
  }

  guardarMovimientos() {
    StorageUtils.guardar(STORAGE_KEYS.MOVIMIENTOS, this.movimientos);
  }

  guardarCategorias() {
    StorageUtils.guardar(STORAGE_KEYS.CATEGORIAS, this.categorias);
  }

  guardarSesion() {
    StorageUtils.guardar(STORAGE_KEYS.SESION, this.sesion);
  }

  // ==================== UTILIDADES ====================

  exportarDatos(usuarioId) {
    return {
      usuario: this.obtenerUsuario(usuarioId),
      movimientos: this.obtenerMovimientosUsuario(usuarioId),
      categorias: this.obtenerCategoriasUsuario(usuarioId),
      fechaExportacion: Utils.obtenerFechaActualISO()
    };
  }
}

// Instancia global
const gestorDatos = new GestorDatos();
