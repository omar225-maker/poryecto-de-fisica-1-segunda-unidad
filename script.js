/**
 * ============================================
 * SIMULACIÓN FÍSICA - UNA PUNO
 * Conservación de Energía y Disipación por Fricción
 * ============================================
 * 
 * Basado en el Informe Final del Proyecto de Física I
 * Universidad Nacional del Altiplano - Puno
 * 
 * @author Desarrollador Web Senior
 * @version 1.0.0
 */

'use strict';

// ============================================
// CONSTANTES FÍSICAS DEL EXPERIMENTO
// (Extraídas de las páginas 10, 11 y 12 del informe)
// ============================================

const CONSTANTES_FISICAS = Object.freeze({
    // Gravedad local de Puno (m/s²)
    g: 9.78,
    
    // Masa del sistema: carrito + pilas (kg)
    m: 0.050,
    
    // Radio del eje (m)
    r: 0.03,
    
    // Constante elástica de la liga (N/m)
    k: 24.5,
    
    // Coeficiente de fricción por defecto (puede ser modificado por el usuario)
    mu_k_default: 4.45
});

// ============================================
// CLASE: CALCULADORA FÍSICA
// Implementa las fórmulas del modelo matemático
// ============================================

class CalculadoraFisica {
    constructor(constantes) {
        this.g = constantes.g;
        this.m = constantes.m;
        this.r = constantes.r;
        this.k = constantes.k;
        this.mu = constantes.mu_k_default; // Valor por defecto, puede actualizarse
    }

    /**
     * Actualiza el coeficiente de fricción
     * @param {number} nuevoMu - Nuevo coeficiente de fricción
     */
    setCoeficienteFriccion(nuevoMu) {
        this.mu = nuevoMu;
    }

    /**
     * Obtiene el coeficiente de fricción actual
     * @returns {number} Coeficiente de fricción
     */
    getCoeficienteFriccion() {
        return this.mu;
    }

    /**
     * Calcula la elongación de la liga elástica
     * Fórmula: x = n × 2πr
     * @param {number} vueltas - Número de vueltas del eje
     * @returns {number} Elongación en metros
     */
    calcularElongacion(vueltas) {
        return vueltas * 2 * Math.PI * this.r;
    }

    /**
     * Calcula la Energía Potencial Elástica almacenada
     * Fórmula: Ue = ½kx²
     * @param {number} elongacion - Elongación en metros
     * @returns {number} Energía en Joules
     */
    calcularEnergiaPotencial(elongacion) {
        return 0.5 * this.k * Math.pow(elongacion, 2);
    }

    /**
     * Calcula el Trabajo realizado por la fricción
     * Fórmula: Wf = μ × m × g × D
     * @param {number} distancia - Distancia recorrida en metros
     * @returns {number} Trabajo en Joules
     */
    calcularTrabajoFriccion(distancia) {
        return this.mu * this.m * this.g * distancia;
    }

    /**
     * Calcula la distancia teórica recorrida
     * Despejando de: ½kx² = μmgD
     * Fórmula: D = kx² / (2μmg)
     * @param {number} elongacion - Elongación en metros
     * @returns {number} Distancia en metros
     */
    calcularDistancia(elongacion) {
        const numerador = this.k * Math.pow(elongacion, 2);
        const denominador = 2 * this.mu * this.m * this.g;
        return numerador / denominador;
    }

    /**
     * Calcula la velocidad inicial teórica
     * Fórmula: v₀ = √(2Ue/m)
     * @param {number} energiaPotencial - Energía en Joules
     * @returns {number} Velocidad en m/s
     */
    calcularVelocidadInicial(energiaPotencial) {
        return Math.sqrt((2 * energiaPotencial) / this.m);
    }

    /**
     * Calcula la desaceleración por fricción
     * Fórmula: a = μ × g
     * @returns {number} Desaceleración en m/s²
     */
    calcularDesaceleracion() {
        return this.mu * this.g;
    }

    /**
     * Ejecuta todos los cálculos para un número de vueltas dado
     * @param {number} vueltas - Número de vueltas
     * @returns {Object} Objeto con todos los resultados
     */
    calcularTodo(vueltas) {
        const elongacion = this.calcularElongacion(vueltas);
        const energiaPotencial = this.calcularEnergiaPotencial(elongacion);
        const distancia = this.calcularDistancia(elongacion);
        const trabajoFriccion = this.calcularTrabajoFriccion(distancia);
        const velocidadInicial = this.calcularVelocidadInicial(energiaPotencial);
        const desaceleracion = this.calcularDesaceleracion();
        
        // Nuevos cálculos
        const fuerzaNormal = this.m * this.g; // N = m × g
        const trabajoElastico = energiaPotencial; // Wel = Ue (positivo)
        const trabajoRozamiento = -energiaPotencial; // Wfr = -Ue (negativo, disipación)
        const fuerzaRozamiento = Math.abs(trabajoRozamiento) / distancia; // fr = |Wfr| / D
        
        // Tiempo de desplazamiento: v = v₀ - at → t = v₀/a
        const tiempoDesplazamiento = velocidadInicial / desaceleracion;
        
        // Velocidad media: vmed = D / t
        const velocidadMedia = distancia / tiempoDesplazamiento;

        return {
            vueltas,
            elongacion,
            fuerzaNormal,
            energiaPotencial,
            trabajoElastico,
            distancia,
            trabajoRozamiento,
            fuerzaRozamiento,
            tiempoDesplazamiento,
            velocidadInicial,
            velocidadMedia,
            desaceleracion,
            // Mantener compatibilidad
            trabajoFriccion
        };
    }
}

// ============================================
// CLASE: SIMULADOR CANVAS
// Maneja la visualización y animación
// ============================================

class SimuladorCanvas {
    constructor(canvasId, calculadora) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.calculadora = calculadora;
        
        // Estado de la simulación
        this.animacionActiva = false;
        this.animacionId = null;
        this.tiempoInicio = null;
        
        // Posición y física del carrito
        this.carritoX = 0;
        this.carritoY = 0;
        this.velocidadActual = 0;
        
        // Datos de la simulación actual
        this.datosSimulacion = null;
        
        // Dimensiones del canvas y escala
        this.ajustarDimensiones();
        
        // Colores del tema
        this.colores = {
            cielo: '#E8F4FD',
            suelo: '#8B7355',
            sueloOscuro: '#6B5344',
            pasto: '#7CB342',
            carrito: '#3498DB',
            carritoOscuro: '#2980B9',
            rueda: '#2C3E50',
            liga: '#E74C3C',
            ligaOscuro: '#C0392B',
            marcador: '#E74C3C',
            texto: '#2C3E50'
        };
        
        // Dibujar estado inicial
        this.dibujarEstadoInicial();
        
        // Manejar redimensionamiento
        window.addEventListener('resize', () => {
            this.ajustarDimensiones();
            if (!this.animacionActiva) {
                this.dibujarEstadoInicial();
            }
        });
    }

    ajustarDimensiones() {
        const contenedor = this.canvas.parentElement;
        const ratio = this.canvas.height / this.canvas.width;
        
        // Ajustar canvas al contenedor manteniendo proporción
        this.anchoReal = this.canvas.width;
        this.altoReal = this.canvas.height;
        
        // Posiciones base
        this.sueloY = this.altoReal - 80;
        this.carritoAncho = 80;
        this.carritoAlto = 45;
        this.carritoY = this.sueloY - this.carritoAlto - 15;
        
        // Posición inicial X del carrito
        this.posicionInicialX = 100;
        this.carritoX = this.posicionInicialX;
        
        // Escala: píxeles por metro
        // Ajustamos para que 0.5m ocupe aproximadamente 600px
        this.escala = 1200; // px/m
    }

    /**
     * Limpia el canvas completamente
     */
    limpiar() {
        this.ctx.clearRect(0, 0, this.anchoReal, this.altoReal);
    }

    /**
     * Dibuja el fondo con cielo degradado
     */
    dibujarFondo() {
        // Cielo con gradiente
        const gradienteCielo = this.ctx.createLinearGradient(0, 0, 0, this.sueloY);
        gradienteCielo.addColorStop(0, '#87CEEB');
        gradienteCielo.addColorStop(1, '#E8F4FD');
        this.ctx.fillStyle = gradienteCielo;
        this.ctx.fillRect(0, 0, this.anchoReal, this.sueloY);
        
        // Sol decorativo
        this.ctx.beginPath();
        this.ctx.arc(this.anchoReal - 80, 60, 35, 0, Math.PI * 2);
        this.ctx.fillStyle = '#FFD93D';
        this.ctx.fill();
        this.ctx.closePath();
    }

    /**
     * Dibuja el suelo con textura y regla métrica
     */
    dibujarSuelo() {
        // Capa de pasto
        this.ctx.fillStyle = this.colores.pasto;
        this.ctx.fillRect(0, this.sueloY - 10, this.anchoReal, 15);
        
        // Suelo principal
        const gradienteSuelo = this.ctx.createLinearGradient(0, this.sueloY, 0, this.altoReal);
        gradienteSuelo.addColorStop(0, this.colores.suelo);
        gradienteSuelo.addColorStop(1, this.colores.sueloOscuro);
        this.ctx.fillStyle = gradienteSuelo;
        this.ctx.fillRect(0, this.sueloY, this.anchoReal, this.altoReal - this.sueloY);
        
        // Línea de superficie
        this.ctx.strokeStyle = '#5D4037';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.sueloY);
        this.ctx.lineTo(this.anchoReal, this.sueloY);
        this.ctx.stroke();
    }

    /**
     * Dibuja la regla métrica en el suelo
     * @param {number} distanciaMaxima - Distancia máxima a mostrar en metros
     */
    dibujarRegla(distanciaMaxima = 0.5) {
        const inicioX = this.posicionInicialX + this.carritoAncho / 2;
        const finX = Math.min(inicioX + distanciaMaxima * this.escala, this.anchoReal - 20);
        const reglY = this.sueloY + 20;
        
        // Línea base de la regla
        this.ctx.strokeStyle = '#FFFFFF';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(inicioX, reglY);
        this.ctx.lineTo(finX, reglY);
        this.ctx.stroke();
        
        // Marcas cada 5 cm (0.05 m)
        const intervalo = 0.05; // metros
        const numMarcas = Math.floor(distanciaMaxima / intervalo) + 1;
        
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = 'bold 11px Arial';
        this.ctx.textAlign = 'center';
        
        for (let i = 0; i < numMarcas; i++) {
            const distancia = i * intervalo;
            const x = inicioX + distancia * this.escala;
            
            if (x > finX) break;
            
            // Marca principal cada 10 cm
            const esMarcaPrincipal = i % 2 === 0;
            const altMarca = esMarcaPrincipal ? 15 : 8;
            
            this.ctx.beginPath();
            this.ctx.moveTo(x, reglY - altMarca / 2);
            this.ctx.lineTo(x, reglY + altMarca / 2);
            this.ctx.stroke();
            
            // Etiqueta cada 10 cm
            if (esMarcaPrincipal) {
                const etiqueta = (distancia * 100).toFixed(0) + ' cm';
                this.ctx.fillText(etiqueta, x, reglY + 28);
            }
        }
        
        // Etiqueta "Distancia"
        this.ctx.font = 'bold 12px Arial';
        this.ctx.fillStyle = '#FFD93D';
        this.ctx.textAlign = 'left';
        this.ctx.fillText('📏 Distancia recorrida', inicioX, reglY + 50);
    }

    /**
     * Dibuja el punto de partida y meta si hay simulación
     */
    dibujarMarcadores(distanciaObjetivo = null) {
        const inicioX = this.posicionInicialX + this.carritoAncho / 2;
        
        // Marcador de inicio
        this.ctx.fillStyle = '#27AE60';
        this.ctx.beginPath();
        this.ctx.moveTo(inicioX, this.sueloY - 5);
        this.ctx.lineTo(inicioX - 8, this.sueloY - 25);
        this.ctx.lineTo(inicioX + 8, this.sueloY - 25);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.font = 'bold 11px Arial';
        this.ctx.fillStyle = '#27AE60';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('INICIO', inicioX, this.sueloY - 30);
        
        // Marcador de meta (distancia objetivo)
        if (distanciaObjetivo !== null) {
            const metaX = inicioX + distanciaObjetivo * this.escala;
            
            // Línea vertical punteada
            this.ctx.strokeStyle = this.colores.marcador;
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([5, 5]);
            this.ctx.beginPath();
            this.ctx.moveTo(metaX, this.sueloY - 60);
            this.ctx.lineTo(metaX, this.sueloY);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
            
            // Bandera de meta
            this.ctx.fillStyle = this.colores.marcador;
            this.ctx.beginPath();
            this.ctx.moveTo(metaX, this.sueloY - 60);
            this.ctx.lineTo(metaX + 30, this.sueloY - 50);
            this.ctx.lineTo(metaX, this.sueloY - 40);
            this.ctx.closePath();
            this.ctx.fill();
            
            // Etiqueta de distancia
            this.ctx.font = 'bold 12px Arial';
            this.ctx.fillStyle = this.colores.marcador;
            this.ctx.textAlign = 'center';
            this.ctx.fillText(`META: ${(distanciaObjetivo * 100).toFixed(1)} cm`, metaX, this.sueloY - 70);
        }
    }

    /**
     * Dibuja la liga elástica estirada
     * @param {boolean} estirada - Si la liga está estirada
     */
    dibujarLiga(estirada = false) {
        const ligaX = 30;
        const ligaY = this.carritoY + this.carritoAlto / 2;
        const carritoFrontal = this.carritoX;
        
        // Poste de anclaje
        this.ctx.fillStyle = '#5D4037';
        this.ctx.fillRect(ligaX - 5, this.sueloY - 80, 10, 80);
        
        // Cabeza del poste
        this.ctx.fillStyle = '#795548';
        this.ctx.beginPath();
        this.ctx.arc(ligaX, this.sueloY - 80, 12, 0, Math.PI * 2);
        this.ctx.fill();
        
        if (estirada && this.carritoX > ligaX + 30) {
            // Liga estirada (zigzag para mostrar tensión)
            const numZigzag = 8;
            const amplitud = 8;
            
            this.ctx.strokeStyle = this.colores.liga;
            this.ctx.lineWidth = 4;
            this.ctx.lineCap = 'round';
            this.ctx.lineJoin = 'round';
            
            this.ctx.beginPath();
            this.ctx.moveTo(ligaX, ligaY);
            
            const distanciaTotal = carritoFrontal - ligaX;
            const segmento = distanciaTotal / numZigzag;
            
            for (let i = 1; i <= numZigzag; i++) {
                const x = ligaX + i * segmento;
                const y = ligaY + (i % 2 === 0 ? -amplitud : amplitud);
                this.ctx.lineTo(x, y);
            }
            
            this.ctx.lineTo(carritoFrontal, ligaY);
            this.ctx.stroke();
            
            // Efecto de brillo
            this.ctx.strokeStyle = this.colores.ligaOscuro;
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        }
    }

    /**
     * Dibuja el carrito con detalles
     */
    dibujarCarrito() {
        const x = this.carritoX;
        const y = this.carritoY;
        const ancho = this.carritoAncho;
        const alto = this.carritoAlto;
        
        // Sombra del carrito
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        this.ctx.beginPath();
        this.ctx.ellipse(x + ancho / 2, this.sueloY + 5, ancho / 2, 8, 0, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Cuerpo del carrito
        const gradienteCarrito = this.ctx.createLinearGradient(x, y, x, y + alto);
        gradienteCarrito.addColorStop(0, '#5DADE2');
        gradienteCarrito.addColorStop(0.5, this.colores.carrito);
        gradienteCarrito.addColorStop(1, this.colores.carritoOscuro);
        
        this.ctx.fillStyle = gradienteCarrito;
        this.ctx.beginPath();
        this.ctx.roundRect(x, y, ancho, alto, 8);
        this.ctx.fill();
        
        // Borde del carrito
        this.ctx.strokeStyle = '#1A5276';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        
        // Ventana/Panel superior
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.fillRect(x + 10, y + 5, ancho - 20, 15);
        
        // Detalles decorativos
        this.ctx.fillStyle = '#E74C3C';
        this.ctx.fillRect(x + ancho - 15, y + 8, 8, 8);
        
        // Ruedas
        const ruedaRadio = 12;
        const ruedaY = y + alto + 3;
        
        // Rueda trasera
        this.dibujarRueda(x + 18, ruedaY, ruedaRadio);
        
        // Rueda delantera
        this.dibujarRueda(x + ancho - 18, ruedaY, ruedaRadio);
        
        // Texto en el carrito
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = 'bold 10px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('FÍSICA I', x + ancho / 2, y + alto - 8);
    }

    /**
     * Dibuja una rueda con detalles
     */
    dibujarRueda(x, y, radio) {
        // Neumático
        this.ctx.fillStyle = this.colores.rueda;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radio, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Rin
        this.ctx.fillStyle = '#95A5A6';
        this.ctx.beginPath();
        this.ctx.arc(x, y, radio * 0.6, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Centro
        this.ctx.fillStyle = '#2C3E50';
        this.ctx.beginPath();
        this.ctx.arc(x, y, radio * 0.25, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Radios
        this.ctx.strokeStyle = '#7F8C8D';
        this.ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
            const angulo = (i * Math.PI) / 2;
            this.ctx.beginPath();
            this.ctx.moveTo(x, y);
            this.ctx.lineTo(
                x + Math.cos(angulo) * radio * 0.55,
                y + Math.sin(angulo) * radio * 0.55
            );
            this.ctx.stroke();
        }
    }

    /**
     * Dibuja información en tiempo real durante la animación
     */
    dibujarInfoTiempoReal(distanciaActual, velocidadActual, tiempoTranscurrido) {
        const panelX = 20;
        const panelY = 20;
        const panelAncho = 180;
        const panelAlto = 90;
        
        // Panel semitransparente
        this.ctx.fillStyle = 'rgba(44, 62, 80, 0.9)';
        this.ctx.beginPath();
        this.ctx.roundRect(panelX, panelY, panelAncho, panelAlto, 10);
        this.ctx.fill();
        
        // Borde
        this.ctx.strokeStyle = '#3498DB';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        
        // Texto
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = 'bold 12px Arial';
        this.ctx.textAlign = 'left';
        
        this.ctx.fillText('⏱️ Tiempo: ' + tiempoTranscurrido.toFixed(2) + ' s', panelX + 15, panelY + 25);
        this.ctx.fillText('📏 Distancia: ' + (distanciaActual * 100).toFixed(1) + ' cm', panelX + 15, panelY + 50);
        this.ctx.fillText('🚀 Velocidad: ' + velocidadActual.toFixed(2) + ' m/s', panelX + 15, panelY + 75);
    }

    /**
     * Dibuja el estado inicial (sin simulación)
     */
    dibujarEstadoInicial() {
        this.limpiar();
        this.dibujarFondo();
        this.dibujarSuelo();
        this.dibujarRegla(0.45);
        this.dibujarLiga(false);
        this.dibujarCarrito();
        
        // Mensaje de instrucción
        this.ctx.fillStyle = 'rgba(44, 62, 80, 0.85)';
        this.ctx.beginPath();
        this.ctx.roundRect(this.anchoReal / 2 - 150, 100, 300, 50, 10);
        this.ctx.fill();
        
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = 'bold 16px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('🚀 Presiona "Iniciar Simulación"', this.anchoReal / 2, 130);
    }

    /**
     * Prepara el canvas para la simulación
     */
    prepararSimulacion(datos) {
        this.datosSimulacion = datos;
        this.carritoX = this.posicionInicialX;
        this.velocidadActual = datos.velocidadInicial;
        
        // Ajustar escala si la distancia es muy grande
        const distanciaPixeles = datos.distancia * this.escala;
        if (distanciaPixeles > this.anchoReal - 250) {
            this.escala = (this.anchoReal - 250) / datos.distancia;
        }
    }

    /**
     * Inicia la animación de la simulación
     */
    iniciarAnimacion(onComplete, onUpdate) {
        if (this.animacionActiva) return;
        
        this.animacionActiva = true;
        this.tiempoInicio = performance.now();
        
        const distanciaObjetivo = this.datosSimulacion.distancia;
        const velocidadInicial = this.datosSimulacion.velocidadInicial;
        const desaceleracion = this.datosSimulacion.desaceleracion;
        const inicioX = this.posicionInicialX + this.carritoAncho / 2;
        
        // Tiempo total teórico: v = v₀ - at → t = v₀/a
        const tiempoTotal = velocidadInicial / desaceleracion;
        
        const animar = (tiempoActual) => {
            const tiempoTranscurrido = (tiempoActual - this.tiempoInicio) / 1000;
            
            // Cinemática con desaceleración uniforme
            // x = v₀t - ½at²
            // v = v₀ - at
            let distanciaActual = velocidadInicial * tiempoTranscurrido - 
                                  0.5 * desaceleracion * Math.pow(tiempoTranscurrido, 2);
            
            let velocidadActual = velocidadInicial - desaceleracion * tiempoTranscurrido;
            
            // Verificar si llegó al final
            if (distanciaActual >= distanciaObjetivo || velocidadActual <= 0) {
                distanciaActual = distanciaObjetivo;
                velocidadActual = 0;
                this.animacionActiva = false;
            }
            
            // Actualizar posición del carrito
            this.carritoX = this.posicionInicialX + distanciaActual * this.escala;
            
            // Redibujar todo
            this.limpiar();
            this.dibujarFondo();
            this.dibujarSuelo();
            this.dibujarRegla(Math.max(distanciaObjetivo + 0.05, 0.45));
            this.dibujarMarcadores(distanciaObjetivo);
            this.dibujarCarrito();
            this.dibujarInfoTiempoReal(distanciaActual, velocidadActual, tiempoTranscurrido);
            
            // Callback de actualización
            if (onUpdate) {
                onUpdate({
                    distancia: distanciaActual,
                    velocidad: velocidadActual,
                    tiempo: tiempoTranscurrido
                });
            }
            
            // Continuar o finalizar
            if (this.animacionActiva) {
                this.animacionId = requestAnimationFrame(animar);
            } else {
                // Animación completada
                this.dibujarEstadoFinal(distanciaObjetivo, tiempoTranscurrido);
                if (onComplete) {
                    onComplete({
                        distanciaFinal: distanciaObjetivo,
                        tiempoTotal: tiempoTranscurrido
                    });
                }
            }
        };
        
        // Iniciar animación
        this.animacionId = requestAnimationFrame(animar);
    }

    /**
     * Dibuja el estado final después de la simulación
     */
    dibujarEstadoFinal(distanciaFinal, tiempoTotal) {
        // Mensaje de completado
        this.ctx.fillStyle = 'rgba(39, 174, 96, 0.9)';
        this.ctx.beginPath();
        this.ctx.roundRect(this.anchoReal / 2 - 180, 90, 360, 60, 10);
        this.ctx.fill();
        
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = 'bold 18px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('✅ SIMULACIÓN COMPLETADA', this.anchoReal / 2, 120);
        
        this.ctx.font = '14px Arial';
        this.ctx.fillText(
            `Distancia: ${(distanciaFinal * 100).toFixed(2)} cm | Tiempo: ${tiempoTotal.toFixed(2)} s`,
            this.anchoReal / 2,
            140
        );
    }

    /**
     * Detiene la animación actual
     */
    detenerAnimacion() {
        if (this.animacionId) {
            cancelAnimationFrame(this.animacionId);
            this.animacionId = null;
        }
        this.animacionActiva = false;
    }

    /**
     * Reinicia el simulador al estado inicial
     */
    reiniciar() {
        this.detenerAnimacion();
        this.carritoX = this.posicionInicialX;
        this.velocidadActual = 0;
        this.datosSimulacion = null;
        this.escala = 1200;
        this.dibujarEstadoInicial();
    }
}

// ============================================
// CLASE: CONTROLADOR UI
// Maneja la interacción con la interfaz
// ============================================

class ControladorUI {
    constructor(calculadora, simulador) {
        this.calculadora = calculadora;
        this.simulador = simulador;
        
        // Referencias a elementos del DOM
        this.inputVueltas = document.getElementById('numero-vueltas');
        this.inputFriccion = document.getElementById('coeficiente-friccion');
        this.btnIniciar = document.getElementById('btn-iniciar');
        this.btnReiniciar = document.getElementById('btn-reiniciar');
        
        // Referencias a parámetros en el panel
        this.paramVueltas = document.getElementById('param-vueltas');
        this.paramFriccion = document.getElementById('param-friccion');
        
        // Tarjetas de resultados
        this.resultados = {
            // Parámetros de entrada
            elongacion: document.querySelector('#resultado-elongacion .valor-resultado'),
            fuerzaNormal: document.querySelector('#resultado-normal .valor-resultado'),
            // Cálculos energéticos
            energia: document.querySelector('#resultado-energia .valor-resultado'),
            trabajoElastico: document.querySelector('#resultado-trabajo-elastico .valor-resultado'),
            // Resultados dinámicos
            distancia: document.querySelector('#resultado-distancia .valor-resultado'),
            trabajoRozamiento: document.querySelector('#resultado-trabajo-friccion .valor-resultado'),
            fuerzaRozamiento: document.querySelector('#resultado-fuerza-friccion .valor-resultado'),
            // Métricas de movimiento
            tiempo: document.querySelector('#resultado-tiempo .valor-resultado'),
            velocidadInicial: document.querySelector('#resultado-velocidad-inicial .valor-resultado'),
            velocidadMedia: document.querySelector('#resultado-velocidad-media .valor-resultado')
        };
        
        // Estado
        this.simulando = false;
        
        // Inicializar eventos
        this.inicializarEventos();
    }

    inicializarEventos() {
        // Botón iniciar
        this.btnIniciar.addEventListener('click', () => this.iniciarSimulacion());
        
        // Botón reiniciar
        this.btnReiniciar.addEventListener('click', () => this.reiniciar());
        
        // Cambio de vueltas (muestra preview de cálculos)
        this.inputVueltas.addEventListener('input', () => {
            this.validarEntradas();
            if (!this.simulando) {
                this.mostrarPreviewCalculos();
            }
        });
        
        // Cambio de coeficiente de fricción
        this.inputFriccion.addEventListener('input', () => {
            this.validarEntradas();
            if (!this.simulando) {
                this.mostrarPreviewCalculos();
            }
        });
        
        // Mostrar preview inicial
        this.mostrarPreviewCalculos();
    }

    /**
     * Valida y corrige las entradas del usuario
     */
    validarEntradas() {
        // Validar vueltas
        let vueltas = parseFloat(this.inputVueltas.value);
        if (isNaN(vueltas) || vueltas < 1) {
            vueltas = 1;
        } else if (vueltas > 50) {
            vueltas = 50;
        }
        
        // Validar coeficiente de fricción
        let mu = parseFloat(this.inputFriccion.value);
        if (isNaN(mu) || mu < 0.01) {
            mu = 0.01;
        } else if (mu > 10) {
            mu = 10;
        }
        
        // Actualizar panel de parámetros
        this.paramVueltas.textContent = vueltas;
        this.paramFriccion.textContent = mu.toFixed(2);
        
        return { vueltas, mu };
    }

    /**
     * Obtiene los valores actuales de entrada
     */
    obtenerValoresEntrada() {
        const vueltas = parseFloat(this.inputVueltas.value) || 3;
        const mu = parseFloat(this.inputFriccion.value) || 4.45;
        return { vueltas, mu };
    }

    /**
     * Muestra un preview de los cálculos sin animar
     */
    mostrarPreviewCalculos() {
        const { vueltas, mu } = this.obtenerValoresEntrada();
        
        // Actualizar coeficiente en la calculadora
        this.calculadora.setCoeficienteFriccion(mu);
        
        const datos = this.calculadora.calcularTodo(vueltas);
        
        // Parámetros de entrada
        this.resultados.elongacion.textContent = `${(datos.elongacion * 100).toFixed(2)} cm`;
        this.resultados.fuerzaNormal.textContent = `${datos.fuerzaNormal.toFixed(4)} N`;
        
        // Cálculos energéticos
        this.resultados.energia.textContent = `${datos.energiaPotencial.toFixed(4)} J`;
        this.resultados.trabajoElastico.textContent = `+${datos.trabajoElastico.toFixed(4)} J`;
        
        // Resultados dinámicos
        this.resultados.distancia.textContent = `${(datos.distancia * 100).toFixed(2)} cm`;
        this.resultados.trabajoRozamiento.textContent = `${datos.trabajoRozamiento.toFixed(4)} J`;
        this.resultados.fuerzaRozamiento.textContent = `${datos.fuerzaRozamiento.toFixed(4)} N`;
        
        // Métricas de movimiento
        this.resultados.tiempo.textContent = `${datos.tiempoDesplazamiento.toFixed(3)} s`;
        this.resultados.velocidadInicial.textContent = `${datos.velocidadInicial.toFixed(3)} m/s`;
        this.resultados.velocidadMedia.textContent = `${datos.velocidadMedia.toFixed(3)} m/s`;
    }

    /**
     * Inicia la simulación completa
     */
    iniciarSimulacion() {
        if (this.simulando) return;
        
        // Validar entradas antes de iniciar
        const { vueltas, mu } = this.validarEntradas();
        
        // Actualizar inputs con valores validados
        this.inputVueltas.value = vueltas;
        this.inputFriccion.value = mu;
        
        this.simulando = true;
        this.btnIniciar.disabled = true;
        this.inputVueltas.disabled = true;
        this.inputFriccion.disabled = true;
        document.body.classList.add('simulando');
        
        // Actualizar coeficiente de fricción en la calculadora
        this.calculadora.setCoeficienteFriccion(mu);
        
        // Calcular todos los valores físicos
        const datos = this.calculadora.calcularTodo(vueltas);
        
        console.log('Datos de simulación:', datos);
        console.log(`Vueltas: ${vueltas}, Coeficiente de fricción: ${mu}`);
        
        // Preparar y ejecutar simulación
        this.simulador.prepararSimulacion(datos);
        
        this.simulador.iniciarAnimacion(
            // onComplete
            (resultado) => {
                console.log('Simulación completada:', resultado);
                this.simulando = false;
                this.btnIniciar.disabled = false;
                document.body.classList.remove('simulando');
            },
            // onUpdate
            (estado) => {
                // Actualizar UI en tiempo real si se desea
            }
        );
        
        // Actualizar resultados finales
        this.actualizarResultados(datos);
    }

    /**
     * Actualiza todas las tarjetas de resultados
     */
    actualizarResultados(datos) {
        // Animación de actualización
        Object.values(this.resultados).forEach(el => {
            if (el) {
                el.style.transition = 'all 0.3s ease';
                el.style.transform = 'scale(1.1)';
                setTimeout(() => {
                    el.style.transform = 'scale(1)';
                }, 300);
            }
        });
        
        // Parámetros de entrada
        this.resultados.elongacion.textContent = `${(datos.elongacion * 100).toFixed(2)} cm`;
        this.resultados.fuerzaNormal.textContent = `${datos.fuerzaNormal.toFixed(4)} N`;
        
        // Cálculos energéticos
        this.resultados.energia.textContent = `${datos.energiaPotencial.toFixed(4)} J`;
        this.resultados.trabajoElastico.textContent = `+${datos.trabajoElastico.toFixed(4)} J`;
        
        // Resultados dinámicos
        this.resultados.distancia.textContent = `${(datos.distancia * 100).toFixed(2)} cm`;
        this.resultados.trabajoRozamiento.textContent = `${datos.trabajoRozamiento.toFixed(4)} J`;
        this.resultados.fuerzaRozamiento.textContent = `${datos.fuerzaRozamiento.toFixed(4)} N`;
        
        // Métricas de movimiento
        this.resultados.tiempo.textContent = `${datos.tiempoDesplazamiento.toFixed(3)} s`;
        this.resultados.velocidadInicial.textContent = `${datos.velocidadInicial.toFixed(3)} m/s`;
        this.resultados.velocidadMedia.textContent = `${datos.velocidadMedia.toFixed(3)} m/s`;
    }

    /**
     * Reinicia todo al estado inicial
     */
    reiniciar() {
        this.simulando = false;
        this.btnIniciar.disabled = false;
        this.inputVueltas.disabled = false;
        this.inputFriccion.disabled = false;
        document.body.classList.remove('simulando');
        
        this.simulador.reiniciar();
        
        // Resetear resultados
        Object.values(this.resultados).forEach(el => {
            el.textContent = '-- ';
        });
        
        // Mostrar preview
        this.mostrarPreviewCalculos();
    }
}

// ============================================
// CLASE: CALCULADORA DE COEFICIENTE DE FRICCIÓN
// Calcula μₖ a partir de datos experimentales
// ============================================

class CalculadoraCoeficiente {
    constructor() {
        // Referencias a elementos del DOM
        this.inputVueltas = document.getElementById('calc-vueltas');
        this.inputDistancia = document.getElementById('calc-distancia');
        this.inputMasa = document.getElementById('calc-masa');
        this.inputRadio = document.getElementById('calc-radio');
        this.inputK = document.getElementById('calc-k');
        this.inputG = document.getElementById('calc-g');
        
        this.btnCalcular = document.getElementById('btn-calcular-mu');
        this.btnUsar = document.getElementById('btn-usar-mu');
        
        // Resultados
        this.valorMuCalculado = document.getElementById('valor-mu-calculado');
        this.elongacionResult = document.getElementById('calc-elongacion-result');
        this.energiaResult = document.getElementById('calc-energia-result');
        this.normalResult = document.getElementById('calc-normal-result');
        
        // Referencia al input de fricción de la simulación
        this.inputFriccionSimulacion = document.getElementById('coeficiente-friccion');
        
        // Último valor calculado
        this.ultimoMuCalculado = null;
        
        // Inicializar eventos
        this.inicializarEventos();
    }
    
    inicializarEventos() {
        this.btnCalcular.addEventListener('click', () => this.calcularCoeficiente());
        this.btnUsar.addEventListener('click', () => this.usarEnSimulacion());
        
        // Calcular automáticamente al cambiar valores
        const inputs = [this.inputVueltas, this.inputDistancia, this.inputMasa, 
                        this.inputRadio, this.inputK, this.inputG];
        inputs.forEach(input => {
            input.addEventListener('input', () => this.calcularCoeficiente());
        });
        
        // Calcular al cargar
        this.calcularCoeficiente();
    }
    
    /**
     * Calcula el coeficiente de fricción a partir de los datos experimentales
     * Fórmula: μₖ = (0.5 × k × x²) / (m × g × D) = Uₑ / (N × D)
     */
    calcularCoeficiente() {
        // Obtener valores
        const n = parseFloat(this.inputVueltas.value) || 3;
        const D = (parseFloat(this.inputDistancia.value) || 10) / 100; // cm a m
        const m = parseFloat(this.inputMasa.value) || 0.050;
        const r = parseFloat(this.inputRadio.value) || 0.03;
        const k = parseFloat(this.inputK.value) || 24.5;
        const g = parseFloat(this.inputG.value) || 9.78;
        
        // Calcular elongación: x = n × 2πr
        const x = n * 2 * Math.PI * r;
        
        // Calcular energía potencial elástica: Ue = 0.5 × k × x²
        const Ue = 0.5 * k * Math.pow(x, 2);
        
        // Calcular fuerza normal: N = m × g
        const N = m * g;
        
        // Calcular coeficiente de fricción: μₖ = Ue / (N × D)
        const mu = Ue / (N * D);
        
        // Guardar último valor
        this.ultimoMuCalculado = mu;
        
        // Mostrar resultados
        this.valorMuCalculado.textContent = `μₖ = ${mu.toFixed(4)}`;
        this.elongacionResult.textContent = `${(x * 100).toFixed(3)} cm (${x.toFixed(4)} m)`;
        this.energiaResult.textContent = `${Ue.toFixed(6)} J`;
        this.normalResult.textContent = `${N.toFixed(4)} N`;
        
        // Efecto visual
        this.valorMuCalculado.style.transform = 'scale(1.05)';
        setTimeout(() => {
            this.valorMuCalculado.style.transform = 'scale(1)';
        }, 200);
        
        return mu;
    }
    
    /**
     * Transfiere el coeficiente calculado a la simulación
     */
    usarEnSimulacion() {
        if (this.ultimoMuCalculado !== null && this.inputFriccionSimulacion) {
            this.inputFriccionSimulacion.value = this.ultimoMuCalculado.toFixed(2);
            
            // Disparar evento de cambio para actualizar la simulación
            const evento = new Event('input', { bubbles: true });
            this.inputFriccionSimulacion.dispatchEvent(evento);
            
            // Efecto visual de confirmación
            this.btnUsar.textContent = '✅ Aplicado!';
            this.btnUsar.style.background = 'var(--color-exito)';
            this.btnUsar.style.color = 'white';
            
            setTimeout(() => {
                this.btnUsar.textContent = '↗️ Usar en Simulación';
                this.btnUsar.style.background = '';
                this.btnUsar.style.color = '';
            }, 2000);
            
            // Scroll suave al panel de control
            document.querySelector('.panel-control').scrollIntoView({ 
                behavior: 'smooth', 
                block: 'start' 
            });
        }
    }
}

// ============================================
// INICIALIZACIÓN DE LA APLICACIÓN
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Iniciando Simulación Física - UNA Puno');
    console.log('📊 Constantes Físicas:', CONSTANTES_FISICAS);
    
    // Crear instancias
    const calculadora = new CalculadoraFisica(CONSTANTES_FISICAS);
    const simulador = new SimuladorCanvas('canvas-simulacion', calculadora);
    const controladorUI = new ControladorUI(calculadora, simulador);
    const calculadoraCoeficiente = new CalculadoraCoeficiente();
    
    // Exponer para debugging (opcional)
    window.simulacionFisica = {
        calculadora,
        simulador,
        controladorUI,
        calculadoraCoeficiente,
        constantes: CONSTANTES_FISICAS
    };
    
    console.log('✅ Simulación lista. Seleccione el número de vueltas e inicie.');
});
