/* array de gastos del usuario */
let gastos = [];

/* inflacion mensual */
const INFLACION_MENSUAL = 0.015;

/* carga los gastos guardados en al iniciar la pagina */
function cargarGastos() {
    const gastosGuardados = localStorage.getItem('gastos');
    if (gastosGuardados) {
        try {
            gastos = JSON.parse(gastosGuardados);
            actualizarDOM();
        } catch (error) {
            console.error('error al cargar gastos:', error);
            gastos = [];
        }
    }
}

/* agrega un nuevo gasto y lo guarda en localStorage */
function agregarGasto(descripcion, categoria, monto, fecha, metodoPago) {
    const nuevoGasto = {
        id: Date.now(),
        descripcion: descripcion,
        categoria: categoria,
        monto: parseFloat(monto),
        fecha: fecha,
        metodoPago: metodoPago
    };

    gastos.push(nuevoGasto);
    guardarGastos();
}

/* elimina un gasto por su id */
function eliminarGasto(id) {
    gastos = gastos.filter(gasto => gasto.id !== id);
    guardarGastos();
}

/* calcula el total de todos los gastos */
function calcularTotal() {
    return gastos.reduce((suma, gasto) => suma + gasto.monto, 0);
}

/* calcula la proyeccion del proximo mes aplicando inflacion */
function calcularProximoMes() {
    const totalActual = calcularTotal();
    const totalProyectado = totalActual * (1 + INFLACION_MENSUAL);
    return totalProyectado;
}

/* encuentra el gasto con mayor monto */
function encontrarGastoMaximo() {
    if (gastos.length === 0) return null;

    return gastos.reduce((max, gasto) => {
        return gasto.monto > max.monto ? gasto : max;
    });
}

/* encuentra el gasto con menor monto */
function encontrarGastoMinimo() {
    if (gastos.length === 0) return null;

    return gastos.reduce((min, gasto) => {
        return gasto.monto < min.monto ? gasto : min;
    });
}

/* suma todos los gastos de una categoria */
function calcularPorCategoria(categoria) {
    return gastos
        .filter(gasto => gasto.categoria === categoria)
        .reduce((suma, gasto) => suma + gasto.monto, 0);
}

/* guarda los gastos en localStorage como string json */
function guardarGastos() {
    try {
        localStorage.setItem('gastos', JSON.stringify(gastos));
    } catch (error) {
        console.error('error al guardar en localStorage:', error);
    }
}

/* elimina todos los gastos y del localStorage */
function vaciarGastos() {
    gastos = [];
    guardarGastos();
}

/* actualiza todo el contenido del DOM */
function actualizarDOM() {
    actualizarTotales();
    actualizarCategorias();
    actualizarListaGastos();
}

/* actualiza los valores del resumen */
function actualizarTotales() {
    const totalGastos = document.getElementById('totalGastos');
    const gastosProximo = document.getElementById('gastosProximo');
    const gastoMaximo = document.getElementById('gastoMaximo');
    const gastoMinimo = document.getElementById('gastoMinimo');
    const detalleMaximo = document.getElementById('detalleMaximo');
    const detalleMinimo = document.getElementById('detalleMinimo');

    const total = calcularTotal();
    const proximo = calcularProximoMes();
    const maximo = encontrarGastoMaximo();
    const minimo = encontrarGastoMinimo();

    totalGastos.textContent = total.toFixed(2);
    gastosProximo.textContent = proximo.toFixed(2);

    if (maximo) {
        gastoMaximo.textContent = maximo.monto.toFixed(2);
        detalleMaximo.textContent = maximo.descripcion + ' (' + maximo.categoria + ')';
    } else {
        gastoMaximo.textContent = '0.00';
        detalleMaximo.textContent = '--';
    }

    if (minimo) {
        gastoMinimo.textContent = minimo.monto.toFixed(2);
        detalleMinimo.textContent = minimo.descripcion + ' (' + minimo.categoria + ')';
    } else {
        gastoMinimo.textContent = '0.00';
        detalleMinimo.textContent = '--';
    }
}

/* actualiza los montos totales de cada categoria */
function actualizarCategorias() {
    const gastosAlimentacion = document.getElementById('gastosAlimentacion');
    const gastosEntretenimiento = document.getElementById('gastosEntretenimiento');
    const gastosSalud = document.getElementById('gastosSalud');
    const gastosSuplementos = document.getElementById('gastosSuplementos');
    const gastosServicios = document.getElementById('gastosServicios');

    gastosAlimentacion.textContent = calcularPorCategoria('Alimentación').toFixed(2);
    gastosEntretenimiento.textContent = calcularPorCategoria('Entretenimiento').toFixed(2);
    gastosSalud.textContent = calcularPorCategoria('Salud').toFixed(2);
    gastosSuplementos.textContent = calcularPorCategoria('Suplementos').toFixed(2);
    gastosServicios.textContent = calcularPorCategoria('Servicios').toFixed(2);
}

/* muestra la lista completa de gastos en el historial */
function actualizarListaGastos() {
    const listaGastos = document.getElementById('listaGastos');

    listaGastos.innerHTML = '';

    if (gastos.length === 0) {
        listaGastos.innerHTML = '<div class="vacio"><p>No hay gastos registrados. Comienza a agregar</p></div>';
        return;
    }

    gastos.forEach((gasto) => {
        const clasePago = gasto.metodoPago.toLowerCase();
        
        const gastoHTML = '<div class="gasto-item">' +
            '<div class="gasto-info">' +
            '<div class="gasto-descripcion">' + gasto.descripcion + '</div>' +
            '<div class="gasto-meta">' +
            '<span>' + gasto.categoria + '</span>' +
            '<span>' + gasto.fecha + '</span>' +
            '<span class="gasto-metodo-pago ' + clasePago + '">' + gasto.metodoPago + '</span>' +
            '</div>' +
            '</div>' +
            '<div class="gasto-monto">$' + gasto.monto.toFixed(2) + '</div>' +
            '<button class="btn-eliminar" onclick="eliminarYActualizar(' + gasto.id + ')">Eliminar</button>' +
            '</div>';
        
        listaGastos.innerHTML += gastoHTML;
    });
}

/* funcion para eliminar y recargar lo que se ve */
function eliminarYActualizar(id) {
    eliminarGasto(id);
    actualizarDOM();
}

/* funcion para vaciar y recargar lo que se ve */
function vaciarYActualizar() {
    vaciarGastos();
    actualizarDOM();
}

/* se ejecuta cuando el dom esta completamente cargado */
document.addEventListener('DOMContentLoaded', () => {
    /* carga los gastos guardados previamente */
    cargarGastos();

    /* obtiene la fecha y la establece a la fecha actual */
    const inputFecha = document.getElementById('fecha');
    const hoy = new Date().toISOString().split('T')[0];
    inputFecha.value = hoy;

    /* obtiene el formulario y agrega listener para el evento submit */
    const formulario = document.getElementById('formularioGasto');
    
    /* evento al enviar el formulario */
    formulario.addEventListener('submit', (evento) => {
        /* evita la recarga de la pagina */
        evento.preventDefault();

        /* obtiene todos los valores del formulario */
        const descripcion = document.getElementById('descripcion').value.trim();
        const categoria = document.getElementById('categoria').value;
        const monto = document.getElementById('monto').value;
        const fecha = document.getElementById('fecha').value;
        const metodoPago = document.getElementById('metodoPago').value;

        /* valida que todos los campos esten completos */
        if (descripcion === '' || categoria === '' || monto === '' || fecha === '' || metodoPago === '') {
            alert('Por favor completa todos los campos');
            return;
        }

        /* valida que el monto sea mayor a cero */
        if (parseFloat(monto) <= 0) {
            alert('El monto debe ser mayor a 0');
            return;
        }

        /* agrega el gasto */
        agregarGasto(descripcion, categoria, monto, fecha, metodoPago);

        /* actualiza el DOM con el nuevo gasto */
        actualizarDOM();

        /* limpia el formulario para agregar otro gasto */
        formulario.reset();

        /* restaura la fecha a hoy */
        inputFecha.value = hoy;
    });

    /* obtiene el boton de vaciar y agrega listener */
    const btnVaciar = document.getElementById('btnVaciar');
    
    /* evento al tocar el boton vaciar */
    btnVaciar.addEventListener('click', () => {
        /* valida que haya gastos y pide confirmacion al usuario */
        if (gastos.length > 0 && confirm('¿Estás seguro de que quieres eliminar TODOS los gastos?')) {
            vaciarYActualizar();
            alert('Todos los gastos han sido eliminados');
        }
    });
});