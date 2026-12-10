const FIREBASE_CONFIG = {
  apiKey: "AIzaSyASZ4d75gnxT6o1qpNCNMrmMYxoKnnvVjE",
  authDomain: "muska-demo.firebaseapp.com",
  projectId: "muska-demo",
  storageBucket: "muska-demo.firebasestorage.app",
  messagingSenderId: "363459956877",
  appId: "1:363459956877:web:2a730dfd544965283352c4",
  measurementId: "G-7KXZ2870WK"
};

//const USE_FIREBASE = FIREBASE_CONFIG.apiKey !== "";
const USE_FIREBASE = true;

// ── MENÚ ──────────────────────────────────────────────────
// ── MENÚ ──────────────────────────────────────────────────
// Misma carta que ve el comensal. Formato de cada fila:
//   [categoría, nombre, precio]                       → plato normal
//   [categoría, nombre, precio, [[opción, precio]…]]   → plato con opciones (se
//                                                        vuelve una fila por opción)
//const MENU_PLACEHOLDER = "Images/Placeholder.png";   // cambia por la foto real cuando la tengas

const MENU_DATA = [
    // platos-fuertes
    ["platos-fuertes", "Crepe Solomito demiglace", 36000],
    ["platos-fuertes", "Solomito con champiñones", 39000],
    ["platos-fuertes", "Crepe de punta de anca de cerdo", 31000],
    ["platos-fuertes", "Crepes de pollo al curry", 31000],
    ["platos-fuertes", "Crepes de pollo y champiñones", 31000],
    ["platos-fuertes", "Crepe de pollo con queso", 29000],
    ["platos-fuertes", "Crepe de camarones al curry", 36000],
    ["platos-fuertes", "Crepe de camarones en leche de coco y piña", 38000],
    ["platos-fuertes", "Poncho y carriel", 31000],
    ["platos-fuertes", "Maicitos rancheros con tocineta y queso", 29000],
    ["platos-fuertes", "Tomate y pesto (vegetariano)", 29000],
    ["platos-fuertes", "Crepe de jamón y queso", 18900],
    ["infantil", "Menú infantil (julianas de pollo apanado con papas a la francesa)", 30000],
    // pastas
    ["pastas", "Pasta a la bolognesa", 34000],
    ["pastas", "Pasta con camarones", 42000],
    ["pastas", "Pasta con tocineta", 36000],
    ["pastas", "Pasta al pesto", 36000],
    // entradas
    ["entradas", "Chicharrón BBQ", 18000],
    ["entradas", "Queso asado", 15000],
    ["entradas", "Nachos", 20000],
    ["entradas", "Tacos Muska", 20000],
    // parrilla
    ["parrilla", "Baby beef", 49000],
    ["parrilla", "Pollo al grill", 41000],
    ["parrilla", "Punta de anca de cerdo", 39000],
    ["parrilla", "Churrasco Brangus", 66000],
    ["parrilla", "Punta de anca Brangus", 66000],
    ["parrilla", "Baby Beef Brangus", 73000],
    // de-autor
    ["de-autor", "Chuleta Muska", 34000],
    ["de-autor", "Papas Muska", 34000],
    ["de-autor", "Rack costilla", 52000],
    // tablas
    ["tablas", "Colombiana", 49000],
    ["tablas", "Americana", 50000],
    // hamburguesas
    ["hamburguesas", "Hamburguesa clásica", 32000],
    ["hamburguesas", "Hamburguesa Muska", 33000],
    ["hamburguesas", "Hamburguesa Argentina", 34000],
    // ensaladas
    ["ensaladas", "Ensalada primavera", 27000],
    ["ensaladas", "Ensalada César", 26000],
    // postres
    ["postres", "Brownie melcochudo", 9000],
    ["postres", "Torta de Chocolate", 14000],
    // gelatos
    ["gelatos", "Stracciatella", 8000, [["Sencillo", 8000], ["Doble", 12000]]],
    ["gelatos", "Chocolate light", 8000, [["Sencillo", 8000], ["Doble", 12000]]],
    ["gelatos", "Pistacho primavera (helado premium)", 10000, [["Sencillo", 10000], ["Doble", 16000]]],
    ["gelatos", "Angelo blue", 8000, [["Sencillo", 8000], ["Doble", 12000]]],
    ["gelatos", "Maracuyá biscotto dark", 8000, [["Sencillo", 8000], ["Doble", 12000]]],
    ["gelatos", "Cafe", 8000, [["Sencillo", 8000], ["Doble", 12000]]],
    ["gelatos", "Torta Matilda (vegano)", 8000, [["Sencillo", 8000], ["Doble", 12000]]],
    ["gelatos", "Vainilla dietética", 8000, [["Sencillo", 8000], ["Doble", 12000]]],
    ["gelatos", "Vainilla", 8000, [["Sencillo", 8000], ["Doble", 12000]]],
    ["gelatos", "Sorbete frutos rojos", 8000, [["Sencillo", 8000], ["Doble", 12000]]],
    ["gelatos", "Brownie", 8000, [["Sencillo", 8000], ["Doble", 12000]]],
    ["gelatos", "Yogurt con amarena", 8000, [["Sencillo", 8000], ["Doble", 12000]]],
    ["gelatos", "Litro de gelato", 32000],
    ["gelatos", "Litro de gelato pistacho", 40000],
    ["gelatos", "Litro de gelato oreo", 40000],
    // copas-helado
    ["copas-helado", "Pezzi di biscotto", 17000],
    ["copas-helado", "Torta al cioccolato", 17000],
    ["copas-helado", "Frutti di bosco", 16000],
    ["copas-helado", "Dietético", 16000],
    ["copas-helado", "Gelato per bambini", 12000],
    ["copas-helado", "Pezzi di melone", 17000],
    // crepes
    ["crepes", "Cioccolato de arequipe", 15000],
    ["crepes", "Striacciatella", 18000],
    ["crepes", "Caramelo Dimiloni", 16000],
    // mini-wafles
    ["mini-wafles", "Miniwaffle bruti di bosco", 16000],
    ["mini-wafles", "Miniwaffle semplice con il gelato", 16000],
    ["mini-wafles", "Miniwaffle semplice con il gelato con pistacho", 16000],
    ["mini-wafles", "Miniwaffle trozos di melone", 16000],
    // bebidas (agua, gaseosas, limonadas, jugos)
    ["bebidas", "Agua mineral", 6000],
    ["bebidas", "Coca-Cola", 7000],
    ["bebidas", "Coca-Cola Zero", 7000],
    ["bebidas", "Soda", 7000],
    ["bebidas", "Limonada natural", 8000],
    ["bebidas", "Limonada de coco", 12000],
    ["bebidas", "Aromática", 6000],
    ["bebidas", "Jugos naturales", 9000, [["En agua", 9000], ["En leche", 10000]]],
    // sodas
    ["sodas", "Soda de cereza", 10000],
    ["sodas", "Soda de jengibre", 10000],
    ["sodas", "Soda de maracuyá", 10000],
    ["sodas", "Soda frutos rojos", 10000],
    ["sodas", "Soda tamarindo", 10000],
    ["sodas", "Soda liche", 10000],
    ["sodas", "Soda michelada", 8000],
    // cervezas (con opción de adición)
    ["cervezas", "Club Colombia", 11000, [["Sola", 11000], ["Con michelada", 12000], ["Con zumo de limón", 12200]]],
    ["cervezas", "Tres Cordilleras", 15000, [["Sola", 15000], ["Con michelada", 16000], ["Con zumo de limón", 16200]]],
    ["cervezas", "Corona", 14000, [["Sola", 14000], ["Con michelada", 15000], ["Con zumo de limón", 15200]]],
    // bebidas calientes
    ["bebidas-calientes", "Café", 7000],
    // cocteles
    ["cocteles", "Coral", 33000],
    ["cocteles", "Mezcalita", 33000],
    ["cocteles", "Viche Mule", 28000],
    ["cocteles", "Affogato", 28000],
    ["cocteles", "Muska Sour", 30000],
    ["cocteles", "Muska Pink", 30000],
    ["cocteles", "Tentación", 28000],
    ["cocteles", "French 75", 30000],
    ["cocteles", "Muska Mimosa", 30000],
    ["cocteles", "Una tarde en Muska", 33000],
    ["cocteles", "Leidy Rose", 31000],
    ["cocteles", "Gin Bramble", 28000],
    ["cocteles", "Milk Shake", 28000],
    ["cocteles", "Trago de tequila", 12000],
    ["cocteles", "Trago de ron", 10000],
    ["cocteles", "Mojito", 28000],
    ["cocteles", "Trago de whisky", 15000],
    ["cocteles", "Copa de vino", 20000, [["Fría", 20000], ["Caliente", 20000]]],
    // Exclusiva de eventos — SOLO el mesero la puede tomar, el cliente no la ve en su carta
    ["cocteles", "Copa de champaña (exclusivo eventos)", 7200],
    // sangrias
    ["sangrias", "Sangría Rosado - Tinto", 85000],
    ["sangrias", "Sangría Lambrusco Rosado - Tinto", 95000],
    ["sangrias", "Sangría de vino blanco con helado de limón", 110000],
    ["sangrias", "Descorche", 80000],
    // licores
    ["licores", "Media Ron Viejo de Caldas 375ml", 73000],
    ["licores", "Trago Ron Viejo de Caldas", 11000],
    ["licores", "Ron Viejo de Caldas Tradicional", 135000],
    ["licores", "Aguardiente Antioqueño Azul 750ml", 130000],
    ["licores", "Aguardiente Antioqueño Verde 750ml", 130000],
    ["licores", "Aguardiente Amarillo Manzanares 750ml", 112000],
    ["licores", "Media Aguardiente Antioqueño Rojo", 65000],
    ["licores", "Media Aguardiente Antioqueño Sin Azúcar", 71000],
    ["licores", "Media Aguardiente Antioqueño Verde", 69000],
    ["licores", "Media Aguardiente Amarillo Manzanares", 63000],
    ["licores", "Trago Aguardiente Antioqueño Azul", 10000],
    ["licores", "Trago Aguardiente Antioqueño Rojo", 10000],
    ["licores", "Trago Aguardiente Antioqueño Verde", 10000],
    // adiciones
    ["adiciones", "Gelato (adición)", 5000],
    ["adiciones", "Gelato premium (adición)", 7000],
    ["adiciones", "Salsa de la casa (adición)", 4000],
    ["adiciones", "Stracciatella (adición)", 5000],
    ["adiciones", "Chocolate light (adición)", 5000],
    ["adiciones", "Pistacho primavera (adición)", 7000],
    ["adiciones", "Angelo blue (adición)", 5000],
    ["adiciones", "Maracuyá biscotto dark (adición)", 5000],
    ["adiciones", "Torta Matilda (adición)", 5000],
    ["adiciones", "Vainilla dietética (adición)", 5000],
    ["adiciones", "Vainilla (adición)", 5000],
    ["adiciones", "Frutos del bosque (adición)", 5000],
    ["adiciones", "Brownie (adición)", 5000],
    ["adiciones", "Yogurt con amarena (adición)", 5000],
    ["adiciones", "Café (adición)", 5000],
];

// Convierte MENU_DATA en la lista plana que usa el resto del panel.
// Las opciones quedan con el mismo nombre que arma el comensal:
// "Stracciatella (Sencillo)", "Jugos naturales (En leche)", etc.
const MENU_ITEMS = [];
MENU_DATA.forEach(([categoria, nombre, precio, opciones]) => {
    const agregar = (name, num) => MENU_ITEMS.push({
        id:       "m" + (MENU_ITEMS.length + 1),
        name,
        price:    "$" + num.toLocaleString("es-CO"),
        priceNum: num,
        //poster:   MENU_PLACEHOLDER,
        categoria
    });
    if (opciones) opciones.forEach(([label, p]) => agregar(`${nombre} (${label})`, p));
    else          agregar(nombre, precio);
});

const TOTAL_MESAS = 25;

// ── FILTROS DE MENÚ ───────────────────────────────────────
let meseroCatActual  = "todos";
let meseroSearchTerm = "";

// ── ESTADO ───────────────────────────────────────────────
let db                     = null;
let nombreMesero           = "";
let llamadas               = [];
let misOrdenes             = [];
let pedidosListos          = [];
let mesaSeleccionada       = null;
let tipoPedidoActual       = "mesa"; // "mesa" | "llevar"
let carrito                = {};
let soundEnabled           = true;
let toastTimer             = null;
let conocidosLlamadas       = new Set();
let conocidosPedidosListos = new Set();
let ultimaKeyLlamadas       = null;
let readyFirstSeen         = {};
let readyLastReminder      = {};
let confirmCallback        = null;
let prevItemsListosState   = {};
let messaging              = null;

const REMINDER_INTERVAL_MS = 2 * 60 * 1000;

function dismissKey() { return "menuAR_dismissed_" + nombreMesero; }
function getDismissedSet() { return new Set(JSON.parse(localStorage.getItem(dismissKey()) || "[]")); }

// ── PANTALLA DE NOMBRE ───────────────────────────────────
function mostrarPantallaDeNombre() {
    const nombreGuardado = sessionStorage.getItem("menuAR_mesero_nombre");
    if (nombreGuardado) {
        nombreMesero = nombreGuardado;
        const disp = document.getElementById("meseroNombreDisplay");
        if (disp) disp.textContent = nombreMesero;
        iniciarApp();
        return;
    }
    const loginScreen = document.getElementById("loginScreen");
    if (loginScreen) loginScreen.style.display = "flex";
}

document.getElementById("loginBtn")?.addEventListener("click", () => {
    const input = document.getElementById("nombreInput")?.value.trim();
    if (!input) { 
        const err = document.getElementById("loginError");
        if (err) err.style.display = "block"; 
        return; 
    }
    nombreMesero = input;
    sessionStorage.setItem("menuAR_mesero_nombre", nombreMesero);
    const disp = document.getElementById("meseroNombreDisplay");
    if (disp) disp.textContent = nombreMesero;
    const loginScreen = document.getElementById("loginScreen");
    if (loginScreen) loginScreen.style.display = "none";
    iniciarApp();
});

document.getElementById("nombreInput")?.addEventListener("keydown", e => {
    if (e.key === "Enter") document.getElementById("loginBtn")?.click();
});

// ── MODAL DE CONFIRMACIÓN ───────────────────────────────
function abrirConfirmModal(title, msg, onOk) {
    const tEl = document.getElementById("confirmModalTitle");
    const mEl = document.getElementById("confirmModalMsg");
    if (tEl) tEl.textContent = title;
    if (mEl) mEl.textContent = msg;
    confirmCallback = onOk;
    document.getElementById("confirmModal")?.classList.add("active");
}
document.getElementById("confirmModalOk")?.addEventListener("click", () => {
    document.getElementById("confirmModal")?.classList.remove("active");
    const cb = confirmCallback;
    confirmCallback = null;
    if (cb) cb();
});
document.getElementById("confirmModalCancel")?.addEventListener("click", () => {
    document.getElementById("confirmModal")?.classList.remove("active");
    confirmCallback = null;
});

// ── CAMBIAR DE PERFIL / LIMPIAR LISTA ────────────────────
document.getElementById("cambiarPerfilBtn")?.addEventListener("click", () => {
    abrirConfirmModal(
        "Cambiar de mesero",
        `¿Seguro que quieres salir como ${nombreMesero}? El dispositivo quedará libre.`,
        () => {
            sessionStorage.removeItem("menuAR_mesero_nombre");
            location.reload();
        }
    );
});

document.getElementById("limpiarMisPedidosBtn")?.addEventListener("click", () => {
    abrirConfirmModal(
        "Limpiar mi lista",
        "Esto solo oculta los pedidos de tu lista personal en este dispositivo. No borra datos en caja ni cocina.",
        () => {
            const dismissed = getDismissedSet();
            misOrdenes.forEach(p => dismissed.add(p.id));
            localStorage.setItem(dismissKey(), JSON.stringify([...dismissed]));
            renderMisOrdenes();
            mostrarToast("Tu lista personal fue limpiada", "fa-broom");
        }
    );
});

// ── FIREBASE INIT ─────────────────────────────────────────
async function initFirebase() {
    if (!USE_FIREBASE || db) return;
    try {
        const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
        const { getFirestore  } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
        db = getFirestore(initializeApp(FIREBASE_CONFIG));
        console.log("Firebase Mesero conectado ✓");
        setLiveStatus("En vivo (Firebase)", false);   // quita el "Conectando..." del encabezado
        //initMessaging();
    } catch(e) {
        console.warn("Error al inicializar Firebase:", e);
        setLiveStatus("Sin conexión", true);
    }
}

// ── SESIÓN DE MESA (mesas/{numero}) ───────────────────────
// Se une a la sesión activa de la mesa (si un comensal ya la abrió desde su
// celular) o abre una nueva. Así, el pedido que toma el mesero cae en la
// MISMA cuenta que ya estén usando los clientes de esa mesa.
async function unirseASesionDeMesa(numeroMesa) {
    if (!numeroMesa) return null;
    const mesaKey = String(numeroMesa);

    if (USE_FIREBASE) {
        try {
            await initFirebase();
            const { doc, getDoc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
            const ref  = doc(db, "mesas", mesaKey);
            const snap = await getDoc(ref);
            if (snap.exists() && snap.data().estado === "activa" && snap.data().sessionId) {
                return snap.data().sessionId;
            }
            const nuevoId = mesaKey + "_" + Date.now();
            await setDoc(ref, { estado: "activa", sessionId: nuevoId, abierta_at: new Date().toISOString() });
            return nuevoId;
        } catch (e) {
            console.warn("No se pudo abrir/unir la sesión de mesa:", e);
            return null;
        }
    }

    const sesiones = JSON.parse(localStorage.getItem("menuAR_mesas_sesiones") || "{}");
    const actual = sesiones[mesaKey];
    if (actual && actual.estado === "activa" && actual.sessionId) return actual.sessionId;
    const nuevoId = mesaKey + "_" + Date.now();
    sesiones[mesaKey] = { estado: "activa", sessionId: nuevoId, abierta_at: new Date().toISOString() };
    localStorage.setItem("menuAR_mesas_sesiones", JSON.stringify(sesiones));
    return nuevoId;
}

// ── LISTENERS ────────────────────────────────────────────
async function startListeners() {
    // VERSIÓN PERSONALIZADA: la libreta (mesero-notas.js) reemplaza esta función.
    // Se desactiva aquí porque, si el mesero ya tenía sesión, iniciarApp() corre
    // ANTES de que cargue mesero-notas.js y esto intentaría leer llamadas/pedidos
    // (que no existen en esta base) y caería en modo demo.
    return;
    if (USE_FIREBASE) {
        try {
            await initFirebase();
            const { collection, query, where, orderBy, onSnapshot } =
                await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");


            // Escuchar llamadas pendientes
            onSnapshot(
                query(collection(db, "llamadas"), where("estado", "==", "pendiente"), orderBy("created_at", "desc")),
                snap => {
                    const prevCount = llamadas.length;
                    llamadas = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                    const hayNuevas = llamadas.some(l => !conocidosLlamadas.has(l.id));
                    if (hayNuevas && prevCount >= 0) {
                        mostrarToast("Nueva llamada de mesa", "fa-bell-concierge");
                        beepLlamada();
                    }
                    llamadas.forEach(l => conocidosLlamadas.add(l.id));
                    renderLlamadas(); 
                    updateBadgeLlamadas();
                }
            );


            // Escuchar pedidos
            onSnapshot(
                query(collection(db, "pedidos"), orderBy("created_at", "desc")),
                snap => {
                    const todosPedidos = snap.docs.map(d => ({ id: d.id, ...d.data() }));


                    procesarPedidosListos(todosPedidos);
                    procesarItemsListosIndividuales(todosPedidos);


                    misOrdenes = todosPedidos.filter(p => p.origen === "mesero").slice(0, 30);
                    renderMisOrdenes();
                }
            );


            setLiveStatus("En vivo (Firebase)", false);
        } catch(e) {
            console.warn("Firebase falló, pasando a modo demo local:", e);
            startLocalMode();
        }
    } else {
        startLocalMode();
    }
}


// ── PROCESAR PEDIDOS Y ÍTEMS LISTOS ───────────────────────
function procesarPedidosListos(todosPedidos) {
    // Solo pedidos TOTALMENTE listos (todos sus ítems ya se marcaron listos y
    // cocina/bar pasó el pedido a "listo"). Un pedido con solo ALGUNOS ítems
    // listos se queda en preparación — no aparece aquí todavía, así no se
    // entrega antes de tiempo ni se pierden de vista los ítems que faltan.
    const nuevos = todosPedidos.filter(
        p => p.estado === "listo" && !conocidosPedidosListos.has(p.id)
    );


    nuevos.forEach(p => {
        conocidosPedidosListos.add(p.id);
        readyFirstSeen[p.id] = Date.now();
        readyLastReminder[p.id] = Date.now();
    });


    if (nuevos.length > 0) {
        const p = nuevos[0];
        mostrarToast(`¡Pedido listo! ${mesaOrLlevarTxt(p)} — ve a buscarlo`, "fa-circle-check");
        beepListo();
        vibrar();
    }


    // DESPUÉS — incluye parciales con ítems marcados por cocina/bar
    pedidosListos = todosPedidos.filter(p =>
        !["entregado","pagado"].includes(p.estado) &&
        (p.estado === "listo" || (p.itemsListosChef || []).length > 0)
    );


    const idsListos = new Set(pedidosListos.map(p => p.id));
    Object.keys(readyFirstSeen).forEach(id => { if (!idsListos.has(id)) delete readyFirstSeen[id]; });
    Object.keys(readyLastReminder).forEach(id => { if (!idsListos.has(id)) delete readyLastReminder[id]; });


    renderEntregar();


    if (nuevos.length > 0) abrirReadyModal();
}


function procesarItemsListosIndividuales(todosPedidos) {
    let huboCambios = false;
    
    todosPedidos.forEach(p => {
        if (!p.itemsListosChef || !p.ultimoItemListo || p.estado === "entregado") return;
        
        const prev = prevItemsListosState[p.id] || [];
        const nuevos = p.itemsListosChef.filter(idx => !prev.includes(idx));
        
        if (nuevos.length > 0) {
            mostrarToast(`Cocina: ${nuevos.length} ítem(s) listo(s) — ${mesaOrLlevarTxt(p)}`, "fa-fire-burner");
            beepListo();
            prevItemsListosState[p.id] = [...p.itemsListosChef];
            huboCambios = true;
        }
    });
    
    if (huboCambios) {
        // Incluir parciales (items marcados pero pedido aún no "listo") en la lista
        const pedidosParciales = todosPedidos.filter(p =>
            !["entregado","pagado"].includes(p.estado) &&
            p.estado !== "listo" &&
            (p.itemsListosChef || []).length > 0
        );
        // Agregar parciales que no estén ya en pedidosListos
        const idsYaListos = new Set(pedidosListos.map(p => p.id));
        pedidosParciales.forEach(p => {
            if (!idsYaListos.has(p.id)) pedidosListos.push(p);
        });
        // Quitar parciales que ya no tienen items listos o pasaron a entregado
        pedidosListos = pedidosListos.filter(p =>
            !["entregado","pagado"].includes(p.estado) &&
            (p.estado === "listo" || (p.itemsListosChef || []).length > 0)
        );
        renderEntregar();
        updateBadgeEntregar();
    }
}

function startLocalMode() {
    setLiveStatus("Modo demo", true);
    cargarLocal();
    setInterval(cargarLocal, 4000);
}


function cargarLocal() {
    const prevLlamadas = llamadas.length;
    llamadas = JSON.parse(localStorage.getItem("menuAR_llamadas")||"[]")
                    .filter(l => l.estado === "pendiente").reverse();
    const hayNuevas = llamadas.some(l => !conocidosLlamadas.has(l.id));
    if (hayNuevas && prevLlamadas >= 0) { mostrarToast("Nueva llamada de mesa", "fa-bell-concierge"); beepLlamada(); }
    llamadas.forEach(l => conocidosLlamadas.add(l.id));


    const todosPedidos = JSON.parse(localStorage.getItem("menuAR_pedidos")||"[]");
    procesarPedidosListos(todosPedidos);
    procesarItemsListosIndividuales(todosPedidos);


    misOrdenes = todosPedidos.filter(p => p.origen === "mesero").reverse();
    renderLlamadas(); 
    renderMisOrdenes(); 
    updateBadgeLlamadas();
}


// ── ACCIONES DE LLAMADAS ─────────────────────────────────
window.atenderLlamada = async function(id) {
    if (USE_FIREBASE && db) {
        const { doc, updateDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
        await updateDoc(doc(db,"llamadas",id), { estado:"atendido", atendidoPor: nombreMesero, atendidoAt: new Date().toISOString() });
    } else {
        const todas = JSON.parse(localStorage.getItem("menuAR_llamadas")||"[]");
        const idx = todas.findIndex(l => l.id === id);
        if (idx !== -1) { todas[idx].estado = "atendido"; todas[idx].atendidoPor = nombreMesero; localStorage.setItem("menuAR_llamadas",JSON.stringify(todas)); }
        cargarLocal();
    }
    mostrarToast(`Llamada atendida por ${nombreMesero}`, "fa-check");
};

window.descartarLlamada = async function(id) {
    if (USE_FIREBASE && db) {
        const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
        await deleteDoc(doc(db,"llamadas",id));
    } else {
        const todas = JSON.parse(localStorage.getItem("menuAR_llamadas")||"[]");
        localStorage.setItem("menuAR_llamadas", JSON.stringify(todas.filter(l => l.id !== id)));
        cargarLocal();
    }
};

// ── RENDERS Y BADGES ─────────────────────────────────────
function renderLlamadas() {
    const el = document.getElementById("llamadasList");
    if (!el) return;
    const key = llamadas.map(l => l.id).join(",");

    if (llamadas.length === 0) {
        if (key !== ultimaKeyLlamadas) {
            el.innerHTML = `<div class="m-empty"><div class="m-empty-icon"><i class="fa-solid fa-bell-concierge"></i></div><p>Sin llamadas pendientes</p></div>`;
        }
        ultimaKeyLlamadas = key;
        return;
    }

    if (key === ultimaKeyLlamadas) {
        el.querySelectorAll("[data-llamada-time]").forEach(span => {
            const l = llamadas.find(x => x.id === span.dataset.llamadaTime);
            if (l) span.textContent = timeAgo(l.created_at);
        });
        return;
    }

    el.innerHTML = llamadas.map(l => `
        <div class="m-call-card">
            <div class="m-call-icon"><i class="fa-solid fa-bell-concierge"></i></div>
            <div class="m-call-info">
                <div class="m-call-mesa">Mesa ${l.mesa}</div>
                <div class="m-call-motivo">${l.motivo || "Mesero"}</div>
                <div class="m-call-time" data-llamada-time="${l.id}">${timeAgo(l.created_at)}</div>
            </div>
            <div class="m-call-actions">
                <button class="m-btn-atender" onclick="atenderLlamada('${l.id}')"><i class="fa-solid fa-check"></i> Me encargo (${nombreMesero})</button>
                <button class="m-btn-dismiss" onclick="descartarLlamada('${l.id}')">Descartar</button>
            </div>
        </div>`).join("");
    ultimaKeyLlamadas = key;
}

function updateBadgeLlamadas() {
    const badge = document.getElementById("badgeLlamadas");
    if (!badge) return;
    badge.textContent = llamadas.length;
    badge.style.display = llamadas.length > 0 ? "flex" : "none";
}

// ── ÍTEMS PARCIALES YA RECOGIDOS POR EL MESERO (tachado) ──────
// Esto es solo para que el mesero recuerde qué ítems de un pedido parcial
// ya llevó a la mesa. Es local a este dispositivo — no cambia el estado
// real del pedido ni afecta a cocina/bar ni a otros meseros.
const ITEMS_ENTREGADOS_KEY = "menuAR_items_entregados_parcial";
function getItemsEntregadosParcial() {
    return JSON.parse(localStorage.getItem(ITEMS_ENTREGADOS_KEY) || "{}");
}
function saveItemsEntregadosParcial(obj) {
    localStorage.setItem(ITEMS_ENTREGADOS_KEY, JSON.stringify(obj));
}

window.toggleItemEntregadoParcial = function(pedidoId, idx) {
    const data = getItemsEntregadosParcial();
    if (!data[pedidoId]) data[pedidoId] = [];
    const pos = data[pedidoId].indexOf(idx);
    if (pos === -1) data[pedidoId].push(idx);
    else data[pedidoId].splice(pos, 1);
    saveItemsEntregadosParcial(data);
    renderEntregar();
};

function resumenItems(p) {
    return (p.items||[]).map(i => `${i.name}${i.qty>1?" x"+i.qty:""}`).join(" · ");
}

// Texto plano (sin ícono) — para toasts (textContent) donde un ícono no se vería.
function mesaOrLlevarTxt(p) {
    if (p.paraLlevar) return p.mesa ? `Para llevar · Mesa ${p.mesa}` : "Para llevar";
    return `Mesa ${p.mesa||"—"}` + (p.mesaAnterior ? ` (antes mesa ${p.mesaAnterior})` : "");
}
// Versión con ícono de Font Awesome — para sitios pintados con innerHTML.
function mesaOrLlevarHtml(p) {
    const icono = p.paraLlevar ? '<i class="fa-solid fa-box"></i> ' : '';
    return icono + mesaOrLlevarTxt(p);
}

function renderEntregar() {
    const el = document.getElementById("entregarList");
    if (!el) return;

    const pedidosParaEntregar = pedidosListos;

    if (pedidosParaEntregar.length === 0) {
        el.innerHTML = `<div class="m-empty"><div class="m-empty-icon"><i class="fa-solid fa-utensils"></i></div><p>No hay pedidos listos por entregar</p></div>`;
    } else {
        el.innerHTML = pedidosParaEntregar.map(p => {
            const vencido     = Date.now() - (readyFirstSeen[p.id]||Date.now()) > REMINDER_INTERVAL_MS;
            const esParcial   = p.estado !== "listo" && (p.itemsListosChef||[]).length > 0;
            const totalItems  = (p.items||[]).length;
            const numListos   = (p.itemsListosChef||[]).length;

            // Lista ítem por ítem con check visual
            const entregadosParcial = getItemsEntregadosParcial()[p.id] || [];
            const itemsDetalle = (p.items||[]).map((item, idx) => {
                const listo     = (p.itemsListosChef||[]).includes(idx);
                const entregado = entregadosParcial.includes(idx);
                return `<div class="m-ready-item-line ${listo ? 'item-listo' : 'item-pendiente'} ${entregado ? 'item-entregado-parcial' : ''}"
                    ${listo ? `onclick="toggleItemEntregadoParcial('${p.id}', ${idx})"` : ''}>
                    <i class="fa-solid ${listo ? 'fa-circle-check' : 'fa-circle-half-stroke'}"></i>
                    <span>${item.name}${item.qty > 1 ? ' x'+item.qty : ''}</span>
                </div>`;
            }).join("");

            const statusLabel = esParcial
                ? `<div class="m-ready-items-status parcial">
                       <i class="fa-solid fa-fire-burner"></i>
                       ${numListos} de ${totalItems} listo(s) — en preparación
                   </div>`
                : `<div class="m-ready-items-status completo">
                       <i class="fa-solid fa-circle-check"></i>
                       Pedido completo — listo para entregar
                   </div>`;

            const boton = esParcial
                ? `<button class="m-btn-entregado parcial-btn" disabled title="Faltan ítems por preparar">
                       <i class="fa-solid fa-hourglass-half"></i> En cocina
                   </button>`
                : `<button class="m-btn-entregado" onclick="marcarEntregado('${p.id}')">
                       <i class="fa-solid fa-check"></i> Entregado
                   </button>`;

            return `
            <div class="m-ready-card ${vencido?"recordatorio":""} ${p.paraLlevar?'card-llevar':''} ${esParcial?'card-parcial':''}">
                <div class="m-ready-icon">
                    <i class="fa-solid ${p.paraLlevar ? 'fa-box' : esParcial ? 'fa-fire-burner' : 'fa-utensils'}"></i>
                </div>
                <div class="m-ready-info">
                    <div class="m-ready-mesa">${mesaOrLlevarHtml(p)}</div>
                    ${p.cliente ? `<div class="m-ready-cliente"><i class="fa-solid fa-user"></i> ${p.cliente}</div>` : ""}
                    ${statusLabel}
                    <div class="m-ready-items-detail">${itemsDetalle}</div>
                    <div class="m-ready-time">
                        ${esParcial ? 'Último ítem hace' : 'Listo hace'} ${timeAgo(p.ultimoItemListo || p.created_at)}
                    </div>
                </div>
                ${boton}
            </div>`;
        }).join("");
    }
    updateBadgeEntregar();
}

function updateBadgeEntregar() {
    const badge = document.getElementById("badgeEntregar");
    if (!badge) return;
    badge.textContent = pedidosListos.length;
    badge.style.display = pedidosListos.length > 0 ? "flex" : "none";
}

window.marcarEntregado = async function(id) {
    const pedido = pedidosListos.find(p => p.id === id);
    await actualizarPedidoEstado(id, {
        estado:      "entregado",
        entregadoPor: nombreMesero,
        entregadoAt:  new Date().toISOString()
    });
    delete readyFirstSeen[id];
    delete readyLastReminder[id];
    delete prevItemsListosState[id];
    // Ya se entregó todo el pedido — limpiamos el tachado local, ya no hace falta
    const entregadosParcial = getItemsEntregadosParcial();
    if (entregadosParcial[id]) { delete entregadosParcial[id]; saveItemsEntregadosParcial(entregadosParcial); }
    // Quitar inmediatamente de la lista de listos → no volverá a aparecer
    pedidosListos = pedidosListos.filter(p => p.id !== id);
    renderEntregar();
    updateBadgeEntregar();
    mostrarToast(`${pedido ? mesaOrLlevarTxt(pedido) : "Pedido"} entregado por ${nombreMesero}`, "fa-circle-check");
    renderReadyModalList();
    if (document.querySelectorAll("#readyModalList .m-ready-modal-item").length === 0) {
        document.getElementById("readyModal")?.classList.remove("active");
    }
};

async function actualizarPedidoEstado(id, datos) {
    if (USE_FIREBASE && db) {
        try {
            const { doc, updateDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
            await updateDoc(doc(db,"pedidos",id), datos);
            return;
        } catch(e) { console.warn("Firebase falló:", e); }
    }
    const todos = JSON.parse(localStorage.getItem("menuAR_pedidos")||"[]");
    const idx = todos.findIndex(p => p.id === id);
    if (idx !== -1) { Object.assign(todos[idx], datos); localStorage.setItem("menuAR_pedidos", JSON.stringify(todos)); }
    cargarLocal();
}

// ── MODALES Y RECORDATORIOS ───────────────────────────────
function renderReadyModalList() {
    const el = document.getElementById("readyModalList");
    if (!el) return;
    el.innerHTML = pedidosListos.map(p => `
        <div class="m-ready-modal-item">
            <div class="m-ready-modal-item-info">
                ${mesaOrLlevarHtml(p)}
                <small>${resumenItems(p)}</small>
            </div>
            <button class="m-btn-entregado" onclick="marcarEntregado('${p.id}')"><i class="fa-solid fa-check"></i> Entregado</button>
        </div>
    `).join("");
}

function abrirReadyModal() {
    if (pedidosListos.length === 0) return;
    renderReadyModalList();
    document.getElementById("readyModal")?.classList.add("active");
}

document.getElementById("readyModalDismiss")?.addEventListener("click", () => {
    document.getElementById("readyModal")?.classList.remove("active");
    const now = Date.now();
    pedidosListos.forEach(p => { readyLastReminder[p.id] = now; });
});

function checkRecordatoriosEntrega() {
    if (pedidosListos.length === 0) return;
    const now = Date.now();

    const vencidos = pedidosListos.filter(p => now - (readyLastReminder[p.id]||readyFirstSeen[p.id]||now) >= REMINDER_INTERVAL_MS);

    if (vencidos.length > 0) {
        vencidos.forEach(p => { readyLastReminder[p.id] = now; });
        mostrarToast(`Recordatorio: aún tienes ${vencidos.length===1?"1 pedido":vencidos.length+" pedidos"} sin entregar`, "fa-clock");
        beepListo();
        vibrar();
        abrirReadyModal();
        renderEntregar();
    }
}
setInterval(checkRecordatoriosEntrega, 30000);

// ── RENDER MIS ÓRDENES ───────────────────────────────────
function renderMisOrdenes() {
    const el = document.getElementById("misOrdenesList");
    if (!el) return;
    const dismissed = getDismissedSet();
    const lista = misOrdenes.filter(p => !dismissed.has(p.id));
    if (lista.length === 0) {
        el.innerHTML = `<div class="m-empty"><div class="m-empty-icon"><i class="fa-solid fa-clipboard-list"></i></div><p>Aún no has tomado órdenes hoy</p></div>`;
        return;
    }
    const chips  = {pendiente:"chip-pendiente",preparando:"chip-preparando",listo:"chip-listo",entregado:"chip-entregado",pagado:"chip-entregado"};
    const labels = {pendiente:"Pendiente",preparando:"Preparando",listo:"¡Listo!",entregado:"Entregado",pagado:"Pagado"};
    el.innerHTML = lista.map(p => {
        const tieneItemsListos = (p.itemsListosChef || []).length > 0;
        return `
        <div class="m-order-card ${tieneItemsListos ? 'con-items-listos' : ''} ${p.paraLlevar ? 'card-llevar' : ''}">
            ${tieneItemsListos ? `
                <div class="chef-items-badge">
                    <i class="fa-solid fa-fire-burner"></i> ${p.itemsListosChef.length} ítem(s) listo(s) de cocina
                </div>
            ` : ''}
            <div class="m-order-card-header">
                <div class="m-order-mesa">${mesaOrLlevarHtml(p)}</div>
                <span class="estado-chip ${chips[p.estado]||"chip-pendiente"}">${labels[p.estado]||p.estado}</span>
            </div>
            <div class="m-order-items">
                ${(p.items||[]).map(i=>`<span>• ${i.name}${i.qty>1?" x"+i.qty:""} — ${i.price}</span>`).join("")}
            </div>
            <div class="m-order-total">${p.total}</div>
            <div class="m-order-time">Tomado por: <strong>${p.tomadoPor||"—"}</strong> · ${timeAgo(p.created_at)}</div>
            ${p.estado==="entregado" ? `<div class="m-order-time">Entregado por: <strong>${p.entregadoPor||"—"}</strong></div>` : ""}
        </div>`;
    }).join("");
}

// ── SELECTOR DE MESAS (dropdown) ─────────────────────────
function renderMesaGrid() {
    // El <select> ya está en el HTML con todas las mesas.
    // Solo conectamos el evento de cambio.
    const sel = document.getElementById("mesaSelect");
    if (!sel) return;
    sel.addEventListener("change", () => {
        const val = parseInt(sel.value);
        if (!isNaN(val) && val > 0) {
            mesaSeleccionada = val;
            const badge = document.getElementById("mesaSelectedBadge");
            const label = document.getElementById("mesaSelectedLabel");
            if (badge) badge.style.display = "flex";
            if (label) label.textContent   = `Mesa ${val} seleccionada`;
        } else {
            mesaSeleccionada = null;
            const badge = document.getElementById("mesaSelectedBadge");
            if (badge) badge.style.display = "none";
        }
    });
}

window.seleccionarMesa = function(n) {
    mesaSeleccionada = n;
    const sel = document.getElementById("mesaSelect");
    if (sel) sel.value = n;
    const badge = document.getElementById("mesaSelectedBadge");
    const label = document.getElementById("mesaSelectedLabel");
    if (badge) badge.style.display = "flex";
    if (label) label.textContent   = `Mesa ${n} seleccionada`;
};

// ── TIPO DE PEDIDO: COMER AQUÍ / PARA LLEVAR ─────────────
function setTipoPedido(tipo) {
    tipoPedidoActual = tipo;
    document.getElementById("tipoComerAquiBtn")?.classList.toggle("active", tipo === "mesa");
    document.getElementById("tipoParaLlevarBtn")?.classList.toggle("active", tipo === "llevar");
    
    const wrap = document.getElementById("mesaSelectorWrap");
    const aviso = document.getElementById("llevarAviso");
    if (wrap) wrap.style.display = tipo === "llevar" ? "none" : "block";
    if (aviso) aviso.style.display = tipo === "llevar" ? "block" : "none";
    
    if (tipo === "llevar") {
        mesaSeleccionada = null;
        const sel = document.getElementById("mesaSelect");
        if (sel) sel.value = "";
        const badge = document.getElementById("mesaSelectedBadge");
        if (badge) badge.style.display = "none";
    }
}
document.getElementById("tipoComerAquiBtn")?.addEventListener("click", () => setTipoPedido("mesa"));
document.getElementById("tipoParaLlevarBtn")?.addEventListener("click", () => setTipoPedido("llevar"));

// ── MENÚ Y CANTIDADES ─────────────────────────────────────
function renderMenuMesero() {
    const filtered = MENU_ITEMS.filter(item => {
        const matchCat    = meseroCatActual === "todos" || item.categoria === meseroCatActual;
        const matchSearch = meseroSearchTerm === "" || item.name.toLowerCase().includes(meseroSearchTerm.toLowerCase());
        return matchCat && matchSearch;
    });

    const el = document.getElementById("meseroMenuList");
    if (!el) return;

    if (filtered.length === 0) {
        el.innerHTML = `<div class="m-menu-empty"><div style="font-size:36px;margin-bottom:8px"><i class="fa-solid fa-magnifying-glass"></i></div><p>No se encontraron platos</p></div>`;
        return;
    }

    // Los separadores solo tienen sentido viendo "Todos" sin buscar nada puntual
    const mostrarSeparadores = meseroCatActual === "todos" && meseroSearchTerm === "";
    let catAnterior = null;
    let html = "";

    filtered.forEach(item => {
        if (mostrarSeparadores && item.categoria && item.categoria !== catAnterior) {
            html += `<div class="m-menu-section-divider">
                <span>${catLabel(item.categoria)}</span>
                <span class="m-menu-section-divider-line"></span>
            </div>`;
            catAnterior = item.categoria;
        }
        html += `
        <div class="m-menu-item ${(carrito[item.id]||0) > 0 ? 'selected' : ''}" id="menuItem_${item.id}">
            <img class="m-menu-item-img" src="${item.poster}" alt="${item.name}" onerror="this.style.display='none'">
            <div class="m-menu-item-info">
                <div class="m-menu-item-name">${item.name}</div>
                <div class="m-menu-item-price">${item.price}</div>
            </div>
            <div class="m-qty-control">
                <button class="m-qty-btn" onclick="cambiarCantidad('${item.id}',-1)">−</button>
                <span class="m-qty-num" id="qty_${item.id}">${carrito[item.id]||0}</span>
                <button class="m-qty-btn" onclick="cambiarCantidad('${item.id}',+1)">+</button>
            </div>
        </div>`;
    });

    el.innerHTML = html;
}

const CAT_LABELS = {
    "platos-fuertes": '<i class="fa-solid fa-drumstick-bite"></i> Platos fuertes',
    "pastas":         '<i class="fa-solid fa-bowl-food"></i> Pastas',
    "entradas": '<i class="fa-solid fa-utensils"></i> Entradas',
    "parrilla":       '<i class="fa-solid fa-fire"></i> Parrilla',
    "de-autor":       '<i class="fa-solid fa-star"></i> De autor',
    "tablas":         '<i class="fa-solid fa-cheese"></i> Tablas',
    "hamburguesas":   '<i class="fa-solid fa-burger"></i> Hamburguesas',
    "ensaladas":      '<i class="fa-solid fa-leaf"></i> Ensaladas',
    "postres":        '<i class="fa-solid fa-cake-candles"></i> Postres',
    "gelatos":        '<i class="fa-solid fa-ice-cream"></i> Gelatos',
    "copas-helado":   '<i class="fa-solid fa-bowl-food"></i> Copas de helado',
    "crepes":         '<i class="fa-solid fa-cookie"></i> Crepes dulces',
    "mini-wafles":    '<i class="fa-solid fa-border-all"></i> Mini wafles',
    "bebidas":        '<i class="fa-solid fa-mug-saucer"></i> Bebidas',
    "cocteles":       '<i class="fa-solid fa-martini-glass-citrus"></i> Cócteles',
    "sangrias":       '<i class="fa-solid fa-wine-glass"></i> Sangrías',
    "licores":        '<i class="fa-solid fa-whiskey-glass"></i> Licores nacionales',
    "adiciones":      '<i class="fa-solid fa-plus"></i> Adición',
    "sodas":            '<i class="fa-solid fa-bottle-water"></i> Sodas',
    "cervezas":         '<i class="fa-solid fa-beer-mug-empty"></i> Cervezas',
    "bebidas-calientes":'<i class="fa-solid fa-mug-hot"></i> Bebidas calientes',
    "infantil":         '<i class="fa-solid fa-child"></i> Menú infantil',
};
function catLabel(cat) {
    return CAT_LABELS[cat] || "";
}

function initMenuFilters() {
    const groupTabs = document.querySelectorAll(".m-group-tab");
    const chips     = document.querySelectorAll(".m-cat-tab");

    // Muestra solo los chips del grupo elegido (el chip "Todos" siempre se ve).
    function mostrarChipsDelGrupo(grupo) {
        chips.forEach(chip => {
            const esTodos   = chip.dataset.cat === "todos";
            const pertenece = esTodos || grupo === "todos" || chip.dataset.group === grupo;
            chip.classList.toggle("m-cat-hidden", !pertenece);
        });
    }
    function activarChip(cat) {
        chips.forEach(c => c.classList.toggle("active", c.dataset.cat === cat));
    }

    groupTabs.forEach(btn => {
        btn.addEventListener("click", () => {
            groupTabs.forEach(b => b.classList.toggle("active", b === btn));
            mostrarChipsDelGrupo(btn.dataset.group);
            meseroCatActual = "todos";
            activarChip("todos");
            renderMenuMesero();
            document.getElementById("meseroCatTabs")?.scrollTo({ left: 0, behavior: "smooth" });
        });
    });

    chips.forEach(chip => {
        chip.addEventListener("click", () => {
            meseroCatActual = chip.dataset.cat;
            activarChip(chip.dataset.cat);
            renderMenuMesero();
        });
    });

    const searchInput = document.getElementById("meseroSearchInput");
    const searchClear = document.getElementById("meseroSearchClear");

    if (searchInput) {
        searchInput.addEventListener("input", () => {
            meseroSearchTerm = searchInput.value.trim();
            if (searchClear) searchClear.style.display = meseroSearchTerm ? "flex" : "none";
            renderMenuMesero();
        });
    }

    if (searchClear) {
        searchClear.addEventListener("click", () => {
            if (searchInput) searchInput.value = "";
            meseroSearchTerm = "";
            searchClear.style.display = "none";
            if (searchInput) searchInput.focus();
            renderMenuMesero();
        });
    }
}

window.cambiarCantidad = function(id, delta) {
    carrito[id] = Math.max(0, (carrito[id]||0) + delta);
    const qtyEl = document.getElementById("qty_"+id);
    if (qtyEl) qtyEl.textContent = carrito[id];
    document.getElementById("menuItem_"+id)?.classList.toggle("selected", carrito[id]>0);
    actualizarCarritoMesero();
};

function actualizarCarritoMesero() {
    const hayItems = Object.values(carrito).some(q => q > 0);
    const count = Object.values(carrito).reduce((s,q) => s + (q>0?q:0), 0);

    // Barra flotante: visible en "Tomar Orden" mientras haya algo en el carrito
    const floatBar = document.getElementById("meseroFloatingCart");
    const enTomarOrden = document.getElementById("tab-tomar")?.classList.contains("active");
    if (floatBar) floatBar.style.display = (hayItems && enTomarOrden) ? "flex" : "none";

    const fCount = document.getElementById("floatingCartCount");
    if (fCount) fCount.textContent = count === 1 ? "1 plato" : `${count} platos`;

    let total = 0;
    MENU_ITEMS.forEach(item => { total += item.priceNum * (carrito[item.id]||0); });
    const fTotal = document.getElementById("floatingCartTotal");
    if (fTotal) fTotal.textContent = "$"+total.toLocaleString("es-CO");

    // Badge en la pestaña "Resumen"
    const badge = document.getElementById("badgeResumen");
    if (badge) {
        badge.textContent = count;
        badge.style.display = count > 0 ? "flex" : "none";
    }

    renderResumenPedido();
}

function renderResumenPedido() {
    const destinoEl = document.getElementById("resumenDestinoInfo");
    if (destinoEl) {
        if (tipoPedidoActual === "llevar") {
            const nombre = (document.getElementById("meseroClienteInput")?.value || "").trim();
            destinoEl.innerHTML = `<i class="fa-solid fa-box"></i> Para llevar${nombre ? " · " + nombre : " · (falta el nombre del cliente)"}`;
        } else if (mesaSeleccionada) {
            destinoEl.innerHTML = `<i class="fa-solid fa-utensils"></i> Mesa ${mesaSeleccionada}`;
        } else {
            destinoEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Falta seleccionar la mesa (ve a "Tomar Orden")`;
        }
    }

    const cont = document.getElementById("resumenItemsList");
    if (!cont) return;
    const itemsEnCarrito = MENU_ITEMS.filter(item => (carrito[item.id]||0) > 0);

    if (itemsEnCarrito.length === 0) {
        cont.innerHTML = `<div class="m-empty"><div class="m-empty-icon"><i class="fa-solid fa-receipt"></i></div><p>Aún no has agregado platos. Ve a "Tomar Orden" para empezar.</p></div>`;
        const wrap = document.getElementById("resumenAccionesWrap");
        if (wrap) wrap.style.display = "none";
        return;
    }

    const wrap = document.getElementById("resumenAccionesWrap");
    if (wrap) wrap.style.display = "block";

    let html = "", total = 0;
    itemsEnCarrito.forEach(item => {
        const qty = carrito[item.id];
        const sub = item.priceNum * qty;
        total += sub;
        html += `
        <div class="m-resumen-item">
            <img class="m-menu-item-img" src="${item.poster}" alt="${item.name}" onerror="this.style.display='none'">
            <div class="m-menu-item-info">
                <div class="m-menu-item-name">${item.name}</div>
                <div class="m-menu-item-price">$${sub.toLocaleString("es-CO")}</div>
                ${item.nota ? `<div class="m-menu-item-nota">📝 ${item.nota}</div>` : ""}
            </div>
            <div class="m-qty-control">
                <button class="m-qty-btn" onclick="cambiarCantidad('${item.id}',-1)">−</button>
                <span class="m-qty-num">${qty}</span>
                <button class="m-qty-btn" onclick="cambiarCantidad('${item.id}',+1)">+</button>
            </div>
            <button class="m-resumen-remove-btn" onclick="eliminarItemCarrito('${item.id}')" title="Quitar plato">
                <i class="fa-solid fa-trash"></i>
            </button>
        </div>`;
    });
    cont.innerHTML = html;

    const totalEl = document.getElementById("resumenTotal");
    if (totalEl) totalEl.textContent = "$"+total.toLocaleString("es-CO");
}

window.eliminarItemCarrito = function(id) {
    carrito[id] = 0;
    const qtyEl = document.getElementById("qty_"+id);
    if (qtyEl) qtyEl.textContent = "0";
    document.getElementById("menuItem_"+id)?.classList.remove("selected");
    actualizarCarritoMesero();
};

// ── CLASIFICACIÓN COCINA / BAR (misma lógica que chef.html y bartender.html) ──
// Esto es lo que decide, ítem por ítem, si algo le llega a cocina o al bar.
// ── CLASIFICACIÓN ÚNICA COCINA / BAR ──
    const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    const CATS_BAR = new Set(["bebidas","sodas","cervezas","bebidas-calientes","cocteles","sangrias","licores","postres","gelatos","copas-helado"]);
    const CATS_COCINA = {
        "entradas":"entradas", "tablas":"entradas", "ensaladas":"entradas",
        "platos-fuertes":"fuertes", "pastas":"fuertes", "parrilla":"fuertes",
        "de-autor":"fuertes", "hamburguesas":"fuertes", "infantil":"fuertes",
        "crepes":"postres", "mini-wafles":"postres",
    };

    function esAdicion(i) {
        return norm(i.categoria).startsWith("adicion") || /\badicion/.test(norm(i.name));
    }

    function esItemDeBar(i) {
        const n = norm(i.name);
        if (esAdicion(i)) return /gelato|helado/.test(n) && !/salsa/.test(n);
        if (i.categoria && CATS_BAR.has(i.categoria)) return true;
        if (i.categoria && CATS_COCINA[i.categoria]) return false;
        return n === "summer tea" || /gelato|helado/.test(n);
    }

    function estacionDeItem(i) {
        if (esItemDeBar(i)) return "otros";
        if (CATS_COCINA[i.categoria]) return CATS_COCINA[i.categoria];
        if (esAdicion(i)) return /postre|chocolate|arequipe|caramelo|fruta|mora|fresa/.test(norm(i.name)) ? "postres" : "fuertes";
        if (norm(i.name) === "papas nativas") return "entradas";
        return "fuertes";
    }

document.getElementById("meseroConfirmBtn")?.addEventListener("click", async () => {
    const esParaLlevar = tipoPedidoActual === "llevar";
    if (!esParaLlevar && !mesaSeleccionada) { mostrarToast("Selecciona una mesa primero", "fa-triangle-exclamation"); return; }

    // Validar nombre del cliente si es para llevar
    const clienteNombre = esParaLlevar
        ? (document.getElementById("meseroClienteInput")?.value || "").trim()
        : "";
    if (esParaLlevar && !clienteNombre) {
        const input = document.getElementById("meseroClienteInput");
        if (input) { input.focus(); input.classList.add("input-error"); setTimeout(() => input.classList.remove("input-error"), 2000); }
        mostrarToast("Escribe el nombre del cliente para continuar", "fa-user");
        return;
    }

    // Leer nota general del pedido
    const notaGeneral = (document.getElementById("meseroNotaGeneral")?.value || "").trim();

    const items = MENU_ITEMS.filter(i => (carrito[i.id]||0) > 0).map(i => ({
        name:i.name, price:i.price, priceNum:i.priceNum, poster:i.poster,
        qty:carrito[i.id], categoria:i.categoria||"",
        nota: [i.nota, notaGeneral].filter(Boolean).join(" · ")
    }));
    if (items.length === 0) { mostrarToast("Agrega al menos un plato", "fa-triangle-exclamation"); return; }

    const total = items.reduce((s,i) => s + i.priceNum * i.qty, 0);
    // Si es para una mesa, nos unimos (o abrimos) su sesión activa para que
    // este pedido caiga en la misma cuenta que ya estén usando sus clientes.
    const sessionId = esParaLlevar ? null : await unirseASesionDeMesa(mesaSeleccionada);

    const base = {
        mesa:        esParaLlevar ? 0 : mesaSeleccionada,
        estado:      "pendiente",
        origen:      "mesero",
        paraLlevar:  esParaLlevar,
        sessionId:   sessionId,
        tomadoPor:   nombreMesero,
        notaGeneral: notaGeneral || null,
        cliente:     clienteNombre || null,   // nombre del cliente para llevar
        created_at:  new Date().toISOString()
    };

    // Separamos comida y bebidas: cada una es su PROPIA tarjeta, independiente
    // por completo — cocina y bar no dependen la una de la otra para nada
    // (ni para marcar "listo" ni para que el mesero la entregue).
    const itemsComida = items.filter(i => estacionDeItem(i) !== "otros");
    const itemsBar    = items.filter(i => estacionDeItem(i) === "otros");

    const totalDe = (lista) => "$" + lista.reduce((s,i)=>s+i.priceNum*i.qty,0).toLocaleString("es-CO");

    const pedidosAGuardar = [];
    if (itemsComida.length > 0) {
        pedidosAGuardar.push({ ...base, items: itemsComida, total: totalDe(itemsComida), destino: "cocina" });
    }
    if (itemsBar.length > 0) {
        pedidosAGuardar.push({ ...base, items: itemsBar, total: totalDe(itemsBar), destino: "bar" });
    }

    await Promise.all(pedidosAGuardar.map(p => guardarPedidoMesero(p)));

    const pedido = { total: "$"+total.toLocaleString("es-CO") }; // solo para el resumen de éxito

    const encabezado = esParaLlevar
        ? `<strong><i class="fa-solid fa-box"></i> Para llevar · ${clienteNombre} — ${nombreMesero}</strong>`
        : `<strong>Mesa ${mesaSeleccionada} — tomado por ${nombreMesero}</strong>`;
    
    const detail = document.getElementById("mSuccessDetail");
    if (detail) {
        detail.innerHTML = encabezado +
            items.map(i => `<span>• ${i.name} x${i.qty} — ${i.price}</span>`).join("") +
            `<strong>Total: ${pedido.total}</strong>`;
    }
    
    document.getElementById("mSuccessModal")?.classList.add("active");

    carrito = {}; 
    mesaSeleccionada = null;
    setTipoPedido("mesa");
    // Reset select
    const mesaSel = document.getElementById("mesaSelect");
    if (mesaSel) mesaSel.value = "";
    const badge = document.getElementById("mesaSelectedBadge");
    if (badge) badge.style.display = "none";
    // Reset nota y nombre cliente
    const notaEl = document.getElementById("meseroNotaGeneral");
    if (notaEl) notaEl.value = "";
    const clienteEl = document.getElementById("meseroClienteInput");
    if (clienteEl) clienteEl.value = "";
    document.querySelectorAll(".m-qty-num").forEach(el => el.textContent="0");
    document.querySelectorAll(".m-menu-item").forEach(el => el.classList.remove("selected"));
    actualizarCarritoMesero();
});

document.getElementById("meseroClearBtn")?.addEventListener("click", () => {
    carrito = {};
    document.querySelectorAll(".m-qty-num").forEach(el => el.textContent="0");
    document.querySelectorAll(".m-menu-item").forEach(el => el.classList.remove("selected"));
    actualizarCarritoMesero();
});

document.getElementById("mSuccessClose")?.addEventListener("click", () => {
    document.getElementById("mSuccessModal")?.classList.remove("active");
    switchTab("tab-pedidos");
});

async function guardarPedidoMesero(pedido) {
    if (USE_FIREBASE) {
        try {
            await initFirebase();
            const { collection: col, addDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
            await addDoc(col(db,"pedidos"), pedido);
            return;
        } catch(e) { console.warn("Firebase falló:", e); }
    }
    const existentes = JSON.parse(localStorage.getItem("menuAR_pedidos")||"[]");
    existentes.push({ id:"mesero_"+Date.now(), ...pedido });
    localStorage.setItem("menuAR_pedidos", JSON.stringify(existentes));
}

// ── NAVEGACIÓN DE TABS Y AUXILIARES ───────────────────────
function switchTab(tabId) {
    document.querySelectorAll(".m-tab").forEach(t => t.classList.toggle("active", t.dataset.tab === tabId));
    document.querySelectorAll(".m-tab-content").forEach(c => c.classList.toggle("active", c.id === tabId));
    if (tabId === "tab-resumen") renderResumenPedido();
    actualizarCarritoMesero();
}
document.querySelectorAll(".m-tab").forEach(tab => tab.addEventListener("click", () => switchTab(tab.dataset.tab)));

// ── NOTIFICACIONES PUSH (MESSAGING) ──────────────────────
async function initMessaging() {
    if (!USE_FIREBASE || !db) return;
    if (!('Notification' in window) || !('serviceWorker' in navigator)) return;
    
    try {
        const { getMessaging, getToken, onMessage } = 
            await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js");
        
        messaging = getMessaging();
        const permission = await Notification.requestPermission();
        
        if (permission !== 'granted') return;
        
        const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
        const token = await getToken(messaging, {
            serviceWorkerRegistration: registration,
            vapidKey: "BKm-bqv5rAWjUgDYtGJiIBk068WYVKfQfrHNM9CvlV7fCdDsJih87QfJE_uOjEM7GGXgvFs39KDNZHlaWEFk-RY"
        });
        
        await guardarTokenMesero(nombreMesero, token);
        
        onMessage(messaging, (payload) => {
            mostrarToast(`${payload.notification.title}: ${payload.notification.body}`, "fa-bell");
            beepLlamada();
        });
    } catch (error) {
        console.warn("FCM Messaging no disponible o bloqueado:", error);
    }
}

async function guardarTokenMesero(nombre, token) {
    if (USE_FIREBASE && db) {
        try {
            const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
            await setDoc(doc(db, "meseros", nombre), {
                nombre: nombre,
                tokenFCM: token,
                updatedAt: new Date().toISOString()
            }, { merge: true });
        } catch (e) {
            console.warn("Error guardando token en Firestore:", e);
        }
    }
}

// ── SONIDOS Y HELPERS ────────────────────────────────────
function setLiveStatus(txt, isDemo) {
    const dot = document.getElementById("liveStatus");
    if (!dot) return;
    dot.textContent = txt;
    dot.className = "live-dot" + (isDemo ? " connecting" : "");
}

function timeAgo(dateStr) {
    if (!dateStr) return "";
    const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
    if (diff < 60)   return diff + "s";
    if (diff < 3600) return Math.floor(diff / 60) + "min";
    return Math.floor(diff / 3600) + "h";
}

function mostrarToast(msg, icon = "fa-bell") {
    const toast = document.getElementById("mToast");
    const toastMsg = document.getElementById("mToastMsg");
    const toastIcon = document.getElementById("mToastIcon");
    if (!toast) return;
    if (toastIcon) toastIcon.className = "fa-solid " + icon;
    if (toastMsg) toastMsg.textContent = msg;
    if (toastTimer) clearTimeout(toastTimer);
    toast.classList.add("show");
    toastTimer = setTimeout(() => toast.classList.remove("show"), 5000);
}

function updateTime() {
    const timeEl = document.getElementById("mTime");
    if (timeEl) {
        timeEl.textContent = new Date().toLocaleTimeString("es-CO", { hour:"2-digit", minute:"2-digit" });
    }
}

function vibrar() {
    try {
        if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 400]);
    } catch(e) {}
}

function beepLlamada() {
    if (!soundEnabled) return;
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const g   = ctx.createGain();
        osc.connect(g); g.connect(ctx.destination);
        osc.type = "sine"; osc.frequency.value = 880;
        g.gain.setValueAtTime(0.3, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.start(); osc.stop(ctx.currentTime + 0.4);
    } catch(e) {}
}

function beepListo() {
    if (!soundEnabled) return;
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        [[523,0],[659,0.2],[784,0.4]].forEach(([freq, t]) => {
            const osc = ctx.createOscillator();
            const g   = ctx.createGain();
            osc.connect(g); g.connect(ctx.destination);
            osc.type = "sine"; osc.frequency.value = freq;
            g.gain.setValueAtTime(0.35, ctx.currentTime + t);
            g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.18);
            osc.start(ctx.currentTime + t);
            osc.stop(ctx.currentTime + t + 0.2);
        });
    } catch(e) {}
}

document.getElementById("soundBtn")?.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    const btn = document.getElementById("soundBtn");
    if (btn) {
        btn.innerHTML = soundEnabled ? '<i class="fa-solid fa-bell"></i>' : '<i class="fa-solid fa-bell-slash"></i>';
        btn.classList.toggle("muted", !soundEnabled);
    }
});

setInterval(updateTime, 10000);
setInterval(() => { renderLlamadas(); renderMisOrdenes(); }, 30000);

// Variable global para reutilizar el contexto de audio
let audioCtx = null;

function getAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
}

// Activa el AudioContext con el primer toque/clic del usuario en la pantalla
window.addEventListener('click', () => {
    getAudioContext();
}, { once: true });

// Actualiza tus funciones beepLlamada y beepListo para usar el contexto reutilizable:
function beepLlamada() {
    if (!soundEnabled) return;
    try {
        const ctx = getAudioContext();
        const osc = ctx.createOscillator();
        const g   = ctx.createGain();
        osc.connect(g); g.connect(ctx.destination);
        osc.type = "sine"; osc.frequency.value = 880;
        g.gain.setValueAtTime(0.3, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.start(); osc.stop(ctx.currentTime + 0.4);
    } catch(e) {}
}

function beepListo() {
    if (!soundEnabled) return;
    try {
        const ctx = getAudioContext();
        [[523,0],[659,0.2],[784,0.4]].forEach(([freq, t]) => {
            const osc = ctx.createOscillator();
            const g   = ctx.createGain();
            osc.connect(g); g.connect(ctx.destination);
            osc.type = "sine"; osc.frequency.value = freq;
            g.gain.setValueAtTime(0.35, ctx.currentTime + t);
            g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.18);
            osc.start(ctx.currentTime + t);
            osc.stop(ctx.currentTime + t + 0.2);
        });
    } catch(e) {}
}

// ── INIT ──────────────────────────────────────────────────
function iniciarApp() {
    renderMesaGrid();
    renderMenuMesero();
    initMenuFilters();
    updateTime();
    startListeners();
    iniciarInstallCheck();   // ← agrega esta línea
}

// ── DETECCIÓN DE PWA / INSTALL PROMPT ────────────────────────────────────
let deferredInstallPrompt = null;   // Para Android: guardar el evento beforeinstallprompt

// Escuchar el evento de Android (Chrome)
window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
});

function isIos() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function isInStandaloneMode() {
    // True si ya está instalada como PWA
    return window.matchMedia("(display-mode: standalone)").matches
        || window.navigator.standalone === true;
}

function mostrarModalInstall() {
    // No mostrar si ya está instalada
    if (isInStandaloneMode()) return;

    // No mostrar si el mesero ya la descartó hoy
    const ultima = localStorage.getItem("menuAR_install_skip");
    if (ultima) {
        const horasPasadas = (Date.now() - parseInt(ultima)) / 3600000;
        if (horasPasadas < 24) return;   // recordar cada 24h
    }

    const overlay = document.getElementById("installOverlay");
    if (!overlay) return;

    if (isIos()) {
        // Solo en Safari de iOS
        const esSafari = /safari/i.test(navigator.userAgent) && !/chrome|fxios|crios/i.test(navigator.userAgent);
        if (!esSafari) return;
        document.getElementById("installIos").style.display    = "block";
        document.getElementById("installAndroid").style.display = "none";
        overlay.style.display = "flex";
    } else if (deferredInstallPrompt) {
        // Android con Chrome — hay prompt nativo disponible
        document.getElementById("installIos").style.display    = "none";
        document.getElementById("installAndroid").style.display = "block";
        overlay.style.display = "flex";
    }
}

// Botón instalar Android
document.getElementById("installAndroidBtn")?.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const result = await deferredInstallPrompt.userChoice;
    if (result.outcome === "accepted") {
        document.getElementById("installOverlay").style.display = "none";
        localStorage.removeItem("menuAR_install_skip");
    }
    deferredInstallPrompt = null;
});

// Botón "Ahora no"
document.getElementById("installSkipBtn")?.addEventListener("click", () => {
    document.getElementById("installOverlay").style.display = "none";
    localStorage.setItem("menuAR_install_skip", Date.now().toString());
});

document.getElementById("floatingCartBtn")?.addEventListener("click", () => {
    switchTab("tab-resumen");
});

// Mostrar el modal 4 segundos después de que el mesero inicia sesión
// (dentro de iniciarApp, después de startListeners)
function iniciarInstallCheck() {
    setTimeout(mostrarModalInstall, 4000);
}

mostrarPantallaDeNombre();

window.addEventListener('DOMContentLoaded', () => {
    iniciarApp();
});

// ====================================================================
// CONSULTAR MESA + NOTIFICACIÓN DE NUEVOS PEDIDOS + EDITAR PEDIDO
// (reutiliza db / initFirebase / mostrarToast / MENU_ITEMS ya existentes)
// ====================================================================
(function () {
    let pedidosTodos      = [];
    let conocidosNotif    = new Set();
    let primeraCargaNotif = true;
    let pedidoEnEdicion   = null;

    const ESTADO_TXT = { pendiente: "En espera", preparando: "Preparando", listo: "¡Listo!", entregado: "Entregado" };
    const ESTADO_CLS = { pendiente: "chip-pendiente", preparando: "chip-preparando", listo: "chip-listo", entregado: "chip-entregado" };

    async function iniciarEscuchaMesas() {
        await initFirebase();
        if (!db) return;
        const { collection, query, orderBy, onSnapshot } =
            await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
        const q = query(collection(db, "pedidos"), orderBy("created_at", "desc"));
        onSnapshot(q, snap => {
            pedidosTodos = snap.docs.map(d => ({ id: d.id, ...d.data() }));

            if (!primeraCargaNotif) {
                pedidosTodos.forEach(p => {
                    if (conocidosNotif.has(p.id)) return;
                    const esMio = p.origen === "mesero" && p.tomadoPor === nombreMesero;
                    if (!esMio) {
                        const destino = p.paraLlevar ? "Para llevar" : `Mesa ${p.mesa || "—"}`;
                        mostrarToast(`🛎️ Nuevo pedido — ${destino}`, "fa-bell-concierge");
                    }
                });
            }
            pedidosTodos.forEach(p => conocidosNotif.add(p.id));
            primeraCargaNotif = false;

            const sel = document.getElementById("consultaMesaSelect");
            if (sel && sel.value) renderConsultaMesa(sel.value);

            // Si estaba editando este pedido y cocina ya lo empezó, cerramos el modal
            if (pedidoEnEdicion) {
                const actual = pedidosTodos.find(x => x.id === pedidoEnEdicion.id);
                if (!actual || actual.estado !== "pendiente") {
                    mostrarToast("Cocina ya empezó este pedido — se cerró la edición", "fa-lock");
                    document.getElementById("editarPedidoModal")?.classList.remove("active");
                    pedidoEnEdicion = null;
                }
            }
        });
    }

    // ── CONSULTAR MESA ──────────────────────────────────────────
    function renderConsultaMesa(mesaVal) {
        const cont = document.getElementById("consultaMesaResultado");
        if (!cont) return;
        if (!mesaVal) {
            cont.innerHTML = `<div class="m-empty"><div class="m-empty-icon"><i class="fa-solid fa-magnifying-glass"></i></div><p>Elige una mesa para ver sus pedidos</p></div>`;
            return;
        }
        const pedidosMesa = pedidosTodos.filter(p =>
            !p.paraLlevar && Number(p.mesa) === Number(mesaVal) && p.estado !== "pagado" && p.estado !== "cancelado"
        ).sort((a,b) => new Date(a.created_at) - new Date(b.created_at));

        if (pedidosMesa.length === 0) {
            cont.innerHTML = `<div class="m-empty"><div class="m-empty-icon"><i class="fa-solid fa-chair"></i></div><p>Esta mesa no tiene pedidos activos ahora mismo</p></div>`;
            return;
        }

        cont.innerHTML = pedidosMesa.map(p => {
            const items = (p.items || []).map(i => `<div>• ${i.name}${i.qty > 1 ? " x" + i.qty : ""}</div>`).join("");
            const total = (p.items || []).reduce((s,i) => s + (i.priceNum || 0) * (i.qty || 1), 0);
            const puedeEditar = p.estado === "pendiente";
            return `
            <div class="m-order-card">
                <div class="m-order-card-header">
                    <span class="m-order-mesa">Mesa ${p.mesa}${p.mesaAnterior ? ` <small style="color:#f5a623">(antes ${p.mesaAnterior})</small>` : ""} <small style="opacity:.6">(${p.destino === "bar" ? "bar" : "cocina"})</small></span>
                    <span class="estado-chip ${ESTADO_CLS[p.estado] || "chip-pendiente"}">${ESTADO_TXT[p.estado] || p.estado}</span>
                </div>
                <div class="m-order-items">${items}</div>
                <div class="m-order-total">$${total.toLocaleString("es-CO")}</div>
                ${puedeEditar
                    ? `<button class="m-btn-secondary" style="margin-top:8px" onclick="abrirEdicionPedidoMesero('${p.id}')"><i class="fa-solid fa-pen"></i> Editar este pedido</button>`
                    : `<div class="m-entregar-hint" style="margin:8px 0 0">Cocina ya empezó — no se puede editar</div>`}
            </div>`;
        }).join("");
    }

    document.getElementById("consultaMesaSelect")?.addEventListener("change", (e) => {
        renderConsultaMesa(e.target.value);
    });

    // ── EDITAR PEDIDO (solo mientras está "pendiente") ───────────
    window.abrirEdicionPedidoMesero = function (pedidoId) {
        const p = pedidosTodos.find(x => x.id === pedidoId);
        if (!p) return;
        if (p.estado !== "pendiente") {
            mostrarToast("Cocina ya empezó a preparar este pedido", "fa-lock");
            return;
        }
        pedidoEnEdicion = { id: p.id, mesa: p.mesa, destino: p.destino, items: (p.items || []).map(i => ({ ...i })), nota: p.notaGeneral || "" };
        document.getElementById("editarPedidoMesaLabel").textContent = `Mesa ${p.mesa}`;
        document.getElementById("editarPedidoNota").value = pedidoEnEdicion.nota;
        document.getElementById("editarPedidoMenuPicker").style.display = "none";
        renderEdicionItems();
        document.getElementById("editarPedidoModal").classList.add("active");
    };

    function renderEdicionItems() {
        const cont = document.getElementById("editarPedidoItemsList");
        if (!pedidoEnEdicion.items.length) {
            cont.innerHTML = `<div class="m-empty"><p>Sin platos — agrega al menos uno o cancela la edición</p></div>`;
        } else {
            cont.innerHTML = pedidoEnEdicion.items.map((it, idx) => `
                <div class="m-resumen-item">
                    <div class="m-menu-item-info">
                        <div class="m-menu-item-name">${it.name}</div>
                        <div class="m-menu-item-price">$${((it.priceNum||0) * (it.qty||1)).toLocaleString("es-CO")}</div>
                    </div>
                    <div class="m-qty-control">
                        <button class="m-qty-btn" onclick="cambiarQtyEdicionMesero(${idx},-1)">−</button>
                        <span class="m-qty-num">${it.qty||1}</span>
                        <button class="m-qty-btn" onclick="cambiarQtyEdicionMesero(${idx},+1)">+</button>
                    </div>
                    <button class="m-resumen-remove-btn" onclick="quitarItemEdicionMesero(${idx})"><i class="fa-solid fa-trash"></i></button>
                </div>`).join("");
        }
        const total = pedidoEnEdicion.items.reduce((s,i) => s + (i.priceNum||0)*(i.qty||1), 0);
        document.getElementById("editarPedidoTotal").textContent = "$" + total.toLocaleString("es-CO");
    }

    window.cambiarQtyEdicionMesero = function (idx, delta) {
        if (!pedidoEnEdicion) return;
        const it = pedidoEnEdicion.items[idx];
        if (!it) return;
        it.qty = Math.max(1, (it.qty||1) + delta);
        renderEdicionItems();
    };
    window.quitarItemEdicionMesero = function (idx) {
        if (!pedidoEnEdicion) return;
        pedidoEnEdicion.items.splice(idx, 1);
        renderEdicionItems();
    };

    // ── AGREGAR PLATOS NUEVOS DESDE EL MENÚ ──────────────────────
    document.getElementById("toggleAgregarPlatoBtn")?.addEventListener("click", () => {
        const picker = document.getElementById("editarPedidoMenuPicker");
        const mostrar = picker.style.display === "none";
        picker.style.display = mostrar ? "block" : "none";
        if (mostrar) renderEdicionMenuPicker("");
    });

    document.getElementById("editarPedidoBuscarInput")?.addEventListener("input", (e) => {
        renderEdicionMenuPicker(e.target.value.trim().toLowerCase());
    });

    function renderEdicionMenuPicker(filtro) {
        const cont = document.getElementById("editarPedidoMenuList");
        if (!cont) return;
        const base = MENU_ITEMS.filter(i => !i.virtual);
        const items = filtro ? base.filter(i => i.name.toLowerCase().includes(filtro)) : base;
        if (items.length === 0) {
            cont.innerHTML = `<div class="m-empty"><p>No se encontraron platos</p></div>`;
            return;
        }
        cont.innerHTML = items.slice(0, 60).map(item => `
            <div class="m-menu-item-add-row">
                <div class="m-menu-item-info">
                    <div class="m-menu-item-name">${item.name}</div>
                    <div class="m-menu-item-price">${item.price}</div>
                </div>
                <button class="m-menu-item-add-btn" onclick="agregarItemEdicionMesero('${item.id}')"><i class="fa-solid fa-plus"></i></button>
            </div>`).join("");
    }

    window.agregarItemEdicionMesero = function (menuId) {
        if (!pedidoEnEdicion) return;
        const menuItem = MENU_ITEMS.find(i => i.id === menuId);
        if (!menuItem) return;
        const existente = pedidoEnEdicion.items.find(i => i.name === menuItem.name);
        if (existente) {
            existente.qty = (existente.qty || 1) + 1;
        } else {
            pedidoEnEdicion.items.push({
                name: menuItem.name, price: menuItem.price, priceNum: menuItem.priceNum,
                poster: menuItem.poster, categoria: menuItem.categoria || "", qty: 1, nota: ""
            });
        }
        renderEdicionItems();
        mostrarToast(`Agregado: ${menuItem.name}`, "fa-circle-plus");
    };

    document.getElementById("cancelarEdicionPedidoMeseroBtn")?.addEventListener("click", () => {
        pedidoEnEdicion = null;
        document.getElementById("editarPedidoModal").classList.remove("active");
    });

    document.getElementById("guardarEdicionPedidoMeseroBtn")?.addEventListener("click", async () => {
        if (!pedidoEnEdicion) return;
        if (pedidoEnEdicion.items.length === 0) {
            mostrarToast("El pedido no puede quedar vacío — para cancelarlo pídelo en caja", "fa-triangle-exclamation");
            return;
        }
        const actual = pedidosTodos.find(x => x.id === pedidoEnEdicion.id);
        if (!actual || actual.estado !== "pendiente") {
            mostrarToast("Cocina ya empezó este pedido — no se guardaron los cambios", "fa-lock");
            document.getElementById("editarPedidoModal").classList.remove("active");
            pedidoEnEdicion = null;
            return;
        }

        // Si se agregaron platos de la OTRA estación (p. ej. el pedido es de cocina
        // y se agregó una bebida), avisamos — ese ítem no aparecerá en el panel
        // correcto hasta que se tome como pedido nuevo. Mantenemos todo en el
        // mismo documento para no complicar la edición.
        const estacionOriginal = pedidoEnEdicion.destino === "bar" ? "otros" : "cocina";
        const huboCruce = pedidoEnEdicion.items.some(i => {
            const esBar = estacionDeItem(i) === "otros";
            return (estacionOriginal === "bar" && !esBar) || (estacionOriginal === "cocina" && esBar);
        });

        const itemsLimpios = pedidoEnEdicion.items.map(i => ({
            name: i.name || "", price: i.price || "", priceNum: i.priceNum || 0,
            poster: i.poster || "", categoria: i.categoria || "", qty: i.qty || 1, nota: i.nota || ""
        }));
        const totalNum = itemsLimpios.reduce((s,i) => s + i.priceNum*i.qty, 0);
        const nota = (document.getElementById("editarPedidoNota").value || "").trim();

        try {
            await initFirebase();
            const { doc, updateDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
            await updateDoc(doc(db, "pedidos", pedidoEnEdicion.id), {
                items: itemsLimpios,
                total: "$" + totalNum.toLocaleString("es-CO"),
                notaGeneral: nota,
                editado_at: new Date().toISOString(),
                editadoPor: nombreMesero
            });
            mostrarToast(
                huboCruce
                    ? "Guardado — ojo: agregaste algo de otra estación, verifícalo con cocina/bar"
                    : "Cambios guardados — cocina y bar ya lo verán actualizado",
                "fa-circle-check"
            );
        } catch (e) {
            console.warn("No se pudo guardar la edición:", e);
            mostrarToast("No se pudo guardar, intenta de nuevo", "fa-triangle-exclamation");
        }

        document.getElementById("editarPedidoModal").classList.remove("active");
        pedidoEnEdicion = null;
    });

    //iniciarEscuchaMesas();
})();