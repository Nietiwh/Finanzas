/**
 * ============================================
 * APLICACIÓN PRINCIPAL
 * ============================================
 * Lógica de interacción y controlador principal
 */

class FinanzasApp {
  constructor() {
    this.gestor = new GestorDatos();
    this.sesionActual = this.gestor.obtenerSesion();
    this.inicializarApp();
  }

  inicializarApp() {
    this.configurarEventos();
    this.mostrarPantallaCorrecta();
    this.actualizarUI();
  }

  configurarEventos() {
    // Autenticación
    document.getElementById('formularioLogin').addEventListener('submit', (e) => this.manejarLogin(e));
    document.getElementById('formularioRegistro').addEventListener('submit', (e) => this.manejarRegistro(e));
    document.getElementById('btnIrRegistro').addEventListener('click', () => this.cambiarAPantalla('registro'));
    document.getElementById('btnIrLogin').addEventListener('click', () => this.cambiarAPantalla('login'));
    document.getElementById('btnCerrarSesion').addEventListener('click', () => this.cerrarSesion());

    // Movimientos
    document.getElementById('formMovimiento').addEventListener('submit', (e) => this.agregarMovimiento(e));
    document.getElementById('buscador').addEventListener('input', (e) => this.buscarMovimientos(e));
    document.getElementById('movTipo').addEventListener('change', () => this.actualizarCategoriasPorTipo());
    document.getElementById('btnGuardarEdit').addEventListener('click', () => this.guardarEdicion());

    // Categorías
    document.getElementById('formCategoria').addEventListener('submit', (e) => this.crearCategoria(e));

    // Reportes
    document.getElementById('btnExportar').addEventListener('click', () => this.exportarDatos());
    document.getElementById('btnGuardarPresupuesto').addEventListener('click', () => this.actualizarPresupuesto());
  }

  // ==================== AUTENTICACIÓN ====================

  manejarLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const contraseña = document.getElementById('loginContraseña').value;

    const resultado = this.gestor.autenticar(email, contraseña);

    if (resultado.exito) {
      this.sesionActual = this.gestor.obtenerSesion();
      this.mostrarPantallaCorrecta();
      this.actualizarUI();
      this.mostrarAlerta('¡Bienvenido ' + resultado.usuario.nombre + '!', 'success');
      document.getElementById('formularioLogin').reset();
    } else {
      this.mostrarAlerta(resultado.error, 'danger');
    }
  }

  manejarRegistro(e) {
    e.preventDefault();
    const nombre = document.getElementById('regNombre').value;
    const email = document.getElementById('regEmail').value;
    const contraseña = document.getElementById('regContraseña').value;
    const confirm = document.getElementById('regConfirm').value;
    const presupuesto = parseFloat(document.getElementById('regPresupuesto').value);

    if (contraseña !== confirm) {
      this.mostrarAlerta('Las contraseñas no coinciden', 'warning');
      return;
    }

    const resultado = this.gestor.crearUsuario({
      nombre,
      email,
      contraseña,
      presupuestoMensual: presupuesto
    });

    if (resultado.exito) {
      this.mostrarAlerta('Registro exitoso. Inicia sesión', 'success');
      document.getElementById('formularioRegistro').reset();
      this.cambiarAPantalla('login');
    } else {
      this.mostrarAlerta(resultado.errores.join(', '), 'danger');
    }
  }

  cerrarSesion() {
    if (confirm('¿Estás seguro?')) {
      this.gestor.cerrarSesion();
      this.sesionActual = null;
      this.mostrarPantallaCorrecta();
      this.mostrarAlerta('Sesión cerrada', 'info');
    }
  }

  // ==================== MOVIMIENTOS ====================

  agregarMovimiento(e) {
    e.preventDefault();

    const resultado = this.gestor.crearMovimiento(this.sesionActual.usuarioActualId, {
      tipo: document.getElementById('movTipo').value,
      categoriaId: document.getElementById('movCategoria').value,
      cantidad: document.getElementById('movCantidad').value,
      descripcion: document.getElementById('movDescripcion').value,
      fecha: document.getElementById('movFecha').value,
      nota: document.getElementById('movNota').value
    });

    if (resultado.exito) {
      this.mostrarAlerta('Movimiento agregado', 'success');
      document.getElementById('formMovimiento').reset();
      this.establecerFechaHoy();
      this.actualizarUI();
    } else {
      this.mostrarAlerta(resultado.errores.join(', '), 'danger');
    }
  }

  editarMovimiento(movimientoId) {
    const movimiento = this.gestor.obtenerMovimiento(movimientoId);
    if (!movimiento) return;

    document.getElementById('editId').value = movimientoId;
    document.getElementById('editCantidad').value = movimiento.cantidad;
    document.getElementById('editDescripcion').value = movimiento.descripcion;
    document.getElementById('editFecha').value = movimiento.fecha;
    document.getElementById('editNota').value = movimiento.nota;

    new bootstrap.Modal(document.getElementById('modalEditarMov')).show();
  }

  guardarEdicion() {
    const movimientoId = parseInt(document.getElementById('editId').value);
    const resultado = this.gestor.actualizarMovimiento(movimientoId, {
      cantidad: document.getElementById('editCantidad').value,
      descripcion: document.getElementById('editDescripcion').value,
      fecha: document.getElementById('editFecha').value,
      nota: document.getElementById('editNota').value
    });

    if (resultado.exito) {
      this.mostrarAlerta('Movimiento actualizado', 'success');
      bootstrap.Modal.getInstance(document.getElementById('modalEditarMov')).hide();
      this.actualizarUI();
    }
  }

  eliminarMovimiento(movimientoId) {
    if (confirm('¿Eliminar este movimiento?')) {
      this.gestor.eliminarMovimiento(movimientoId);
      this.mostrarAlerta('Movimiento eliminado', 'success');
      this.actualizarUI();
    }
  }

  buscarMovimientos(e) {
    const texto = e.target.value;
    const resultado = this.gestor.buscarMovimientos(this.sesionActual.usuarioActualId, texto);
    this.mostrarMovimientos(resultado);
  }

  // ==================== CATEGORÍAS ====================

  crearCategoria(e) {
    e.preventDefault();

    const resultado = this.gestor.crearCategoria(this.sesionActual.usuarioActualId, {
      nombre: document.getElementById('catNombre').value,
      tipo: document.getElementById('catTipo').value,
      icono: document.getElementById('catIcono').value,
      color: document.getElementById('catColor').value
    });

    if (resultado.exito) {
      this.mostrarAlerta('Categoría creada', 'success');
      document.getElementById('formCategoria').reset();
      this.actualizarUI();
    } else {
      this.mostrarAlerta(resultado.errores.join(', '), 'danger');
    }
  }

  eliminarCategoria(categoriaId) {
    if (confirm('¿Eliminar esta categoría?')) {
      const resultado = this.gestor.eliminarCategoria(categoriaId);
      if (resultado.exito) {
        this.mostrarAlerta('Categoría eliminada', 'success');
        this.actualizarUI();
      } else {
        this.mostrarAlerta(resultado.error, 'danger');
      }
    }
  }

  actualizarCategoriasPorTipo() {
    const tipo = document.getElementById('movTipo').value;
    const categorias = this.gestor.obtenerCategoriasPorTipo(this.sesionActual.usuarioActualId, tipo);
    const select = document.getElementById('movCategoria');

    select.innerHTML = '<option value="">Seleccionar</option>' +
      categorias.map(c => `<option value="${c.id}">${c.icono} ${c.nombre}</option>`).join('');
  }

  // ==================== ACTUALIZACIÓN DE UI ====================

  actualizarUI() {
    if (!this.sesionActual) return;

    this.actualizarEstadisticas();
    this.mostrarMovimientosRecientes();
    this.mostrarMovimientos(this.gestor.obtenerMovimientosUsuario(this.sesionActual.usuarioActualId));
    this.mostrarCategorias();
    this.mostrarReportes();
    this.actualizarCategoriasPorTipo();

    if (this.sesionActual.usuarioActualRol === 'admin') {
      document.getElementById('tabAdminLi').style.display = 'block';
      this.mostrarPanelAdmin();
    }
  }

  actualizarEstadisticas() {
    const movimientos = this.gestor.obtenerMovimientosUsuario(this.sesionActual.usuarioActualId);
    const ingresos = Calculos.calcularTotalIngresos(movimientos);
    const gastos = Calculos.calcularTotalGastos(movimientos);
    const balance = Calculos.calcularBalance(movimientos);
    const usuario = this.gestor.obtenerUsuario(this.sesionActual.usuarioActualId);

    document.getElementById('totalIngresos').textContent = Utils.formatearMoneda(ingresos);
    document.getElementById('totalGastos').textContent = Utils.formatearMoneda(gastos);
    document.getElementById('balance').textContent = Utils.formatearMoneda(balance);
    document.getElementById('presupuestMes').textContent = Utils.formatearMoneda(usuario.presupuestoMensual);
    document.getElementById('presupuestoMensual').value = usuario.presupuestoMensual;
    document.getElementById('usuarioNombre').textContent = '👤 ' + usuario.nombre;
  }

  mostrarMovimientosRecientes() {
    const movimientos = this.gestor.obtenerMovimientosUsuario(this.sesionActual.usuarioActualId)
      .slice(0, 5);
    this.mostrarMovimientos(movimientos, 'listaMostRecent', true);
  }

  mostrarMovimientos(movimientos, contenedor = 'listaMovimientos', soloLectura = false) {
    const html = movimientos.map(mov => {
      const categoria = this.gestor.obtenerCategoria(mov.categoriaId);
      const claseTipo = mov.tipo === 'ingreso' ? 'text-success' : 'text-danger';
      const signo = mov.tipo === 'ingreso' ? '+' : '-';

      return `
        <div class="mov-item" style="border-left: 4px solid ${categoria?.color || '#ccc'}">
          <div class="mov-header">
            <span class="mov-icono">${categoria?.icono || '📌'}</span>
            <div class="mov-info">
              <strong>${mov.descripcion}</strong>
              <small class="text-muted">${Utils.formatearFecha(mov.fecha, 'es')} - ${categoria?.nombre}</small>
            </div>
            <span class="${claseTipo} fw-bold">${signo}${Utils.formatearMoneda(mov.cantidad)}</span>
          </div>
          ${!soloLectura ? `
            <div class="mov-actions">
              <button class="btn btn-sm btn-warning" onclick="app.editarMovimiento(${mov.id})">
                <i class="fas fa-edit"></i>
              </button>
              <button class="btn btn-sm btn-danger" onclick="app.eliminarMovimiento(${mov.id})">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

    const elemento = document.getElementById(contenedor);
    elemento.innerHTML = html || '<p class="text-muted">No hay movimientos</p>';
  }

  mostrarCategorias() {
    const categorias = this.gestor.obtenerCategoriasUsuario(this.sesionActual.usuarioActualId)
      .filter(c => c.personalizada);

    const html = categorias.map(cat => `
      <div class="cat-item">
        <div class="cat-info">
          <span class="cat-icono">${cat.icono}</span>
          <div>
            <strong>${cat.nombre}</strong>
            <small class="text-muted">${cat.tipo}</small>
          </div>
        </div>
        <button class="btn btn-sm btn-danger" onclick="app.eliminarCategoria('${cat.id}')">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    `).join('');

    document.getElementById('listaCategorias').innerHTML = html || '<p class="text-muted">No hay categorías personalizadas</p>';
  }

  mostrarReportes() {
    const movimientos = this.gestor.obtenerMovimientosUsuario(this.sesionActual.usuarioActualId);
    const meses = {};

    movimientos.forEach(mov => {
      const mes = mov.fecha.substring(0, 7);
      if (!meses[mes]) meses[mes] = { ingresos: 0, gastos: 0 };
      if (mov.tipo === 'ingreso') meses[mes].ingresos += mov.cantidad;
      else meses[mes].gastos += mov.cantidad;
    });

    const html = Object.entries(meses)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, 12)
      .map(([mes, datos]) => `
        <tr>
          <td>${Utils.formatearFecha(mes + '-01', 'es').substring(0, 16)}</td>
          <td class="text-success">${Utils.formatearMoneda(datos.ingresos)}</td>
          <td class="text-danger">${Utils.formatearMoneda(datos.gastos)}</td>
          <td>${Utils.formatearMoneda(datos.ingresos - datos.gastos)}</td>
        </tr>
      `).join('');

    document.getElementById('tablaReportes').innerHTML = html;
  }

  mostrarPanelAdmin() {
    // Mostrar todos los usuarios
    const usuarios = this.gestor.obtenerTodosUsuarios();
    const htmlUsuarios = usuarios.map(u => `
      <tr>
        <td>${u.nombre}</td>
        <td>${u.email}</td>
        <td>${Utils.formatearMoneda(u.presupuestoMensual)}</td>
        <td>${Utils.formatearFecha(u.fechaRegistro, 'es')}</td>
        <td><i class="fas ${u.activo ? 'fa-check text-success' : 'fa-times text-danger'}"></i></td>
      </tr>
    `).join('');
    document.getElementById('tablaUsuarios').innerHTML = htmlUsuarios;

    // Mostrar usuarios con sobrepresupuesto
    const overbudget = usuarios.filter(u => {
      const movimientos = this.gestor.movimientos.filter(m => m.usuarioId === u.id && m.tipo === 'gasto');
      const gastosMes = Calculos.movimientosDelMes(movimientos);
      const totalGastos = gastosMes.reduce((s, m) => s + m.cantidad, 0);
      return totalGastos > u.presupuestoMensual;
    });

    const htmlOverbudget = overbudget.map(u => {
      const movimientos = this.gestor.movimientos.filter(m => m.usuarioId === u.id && m.tipo === 'gasto');
      const gastosMes = Calculos.movimientosDelMes(movimientos);
      const totalGastos = gastosMes.reduce((s, m) => s + m.cantidad, 0);
      const exceso = totalGastos - u.presupuestoMensual;

      return `
        <div class="alert alert-warning">
          <strong>${u.nombre}</strong> - Ha gastado ${Utils.formatearMoneda(totalGastos)} 
          de ${Utils.formatearMoneda(u.presupuestoMensual)} 
          <span class="badge bg-danger">${Utils.formatearMoneda(exceso)} de exceso</span>
        </div>
      `;
    }).join('');

    document.getElementById('listaOverbudget').innerHTML = htmlOverbudget || '<p class="text-muted">Todos en presupuesto</p>';
  }

  exportarDatos() {
    const datos = this.gestor.exportarDatos(this.sesionActual.usuarioActualId);
    StorageUtils.exportarJSON(datos, `finanzas_${Utils.obtenerFechaHoy()}.json`);
    this.mostrarAlerta('Datos exportados', 'success');
  }

  actualizarPresupuesto() {
    const nuevoPresupuesto = parseFloat(document.getElementById('presupuestoMensual').value);
    const resultado = this.gestor.actualizarUsuario(this.sesionActual.usuarioActualId, {
      presupuestoMensual: nuevoPresupuesto
    });

    if (resultado.exito) {
      this.mostrarAlerta('Presupuesto actualizado', 'success');
      this.actualizarEstadisticas();
    }
  }

  // ==================== UTILIDADES UI ====================

  mostrarPantallaCorrecta() {
    const pantallaAuth = document.getElementById('pantallaAuth');
    const pantallaUsuario = document.getElementById('pantallaUsuario');
    const btnSalir = document.getElementById('btnCerrarSesion');
    const usuarioNombre = document.getElementById('usuarioNombre');

    if (this.sesionActual) {
      pantallaAuth.classList.add('d-none');
      pantallaUsuario.classList.remove('d-none');
      btnSalir.classList.remove('d-none');
      usuarioNombre.classList.remove('d-none');
    } else {
      pantallaAuth.classList.remove('d-none');
      pantallaUsuario.classList.add('d-none');
      btnSalir.classList.add('d-none');
      usuarioNombre.classList.add('d-none');
    }
  }

  cambiarAPantalla(tipo) {
    const login = document.getElementById('seccionLogin');
    const registro = document.getElementById('seccionRegistro');

    if (tipo === 'login') {
      login.classList.remove('auth-hidden');
      registro.classList.add('auth-hidden');
    } else {
      login.classList.add('auth-hidden');
      registro.classList.remove('auth-hidden');
    }
  }

  mostrarAlerta(mensaje, tipo = 'info') {
    const alerta = document.createElement('div');
    alerta.className = `alert alert-${tipo} alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x`;
    alerta.style.zIndex = '9999';
    alerta.innerHTML = `
      ${mensaje}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    document.body.appendChild(alerta);
    setTimeout(() => alerta.remove(), 3500);
  }

  establecerFechaHoy() {
    document.getElementById('movFecha').value = Utils.obtenerFechaHoy();
  }
}

// Inicializar aplicación
const app = new FinanzasApp();
