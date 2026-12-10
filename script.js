const firebaseConfig = {
  apiKey: "AIzaSyASZ4d75gnxT6o1qpNCNMrmMYxoKnnvVjE",
  authDomain: "muska-demo.firebaseapp.com",
  projectId: "muska-demo",
  storageBucket: "muska-demo.firebasestorage.app",
  messagingSenderId: "363459956877",
  appId: "1:363459956877:web:2a730dfd544965283352c4",
  measurementId: "G-7KXZ2870WK"
};

// const USE_FIREBASE = FIREBASE_CONFIG.apiKey !== "";
const USE_FIREBASE = true;

const IMG_PLACEHOLDER = "Images/Placeholder.webp";

// ============ RENDIMIENTO ============
// El <head> de index.html marca <html class="low-end"> en equipos de gama baja.
const equipoLimitado = document.documentElement.classList.contains("low-end");

// ============ INTERRUPTORES 3D ============
const DESACTIVAR_3D_MANUAL  = false;    // true = sin 3D (solo fotos) · false = 3D permitido
const MINIATURAS_GIRATORIAS = false;   // las miniaturas girando en la lista (lo más pesado)

// Red lenta o "ahorro de datos" → se apaga el 3D solo
const redLenta = (() => {
    try {
        const c = navigator.connection || {};
        return c.saveData === true ||
               /(^|-)(slow-2g|2g|3g)$/.test(c.effectiveType || "") ||
               (c.downlink && c.downlink < 1.5);
    } catch (e) { return false; }
})();
const DESACTIVAR_3D = DESACTIVAR_3D_MANUAL || redLenta;
if (DESACTIVAR_3D) document.documentElement.classList.add("sin-3d");

let modelViewerPromesa = null;
function cargarModelViewer() {
    if (DESACTIVAR_3D) return Promise.resolve();   // no descarga nada
    if (!modelViewerPromesa) {
        // Decodificador Meshopt: debe configurarse ANTES de cargar model-viewer
        self.ModelViewerElement = self.ModelViewerElement || {};
        self.ModelViewerElement.meshoptDecoderLocation =
            new URL("libs/meshopt_decoder.js", location.href).href;

        modelViewerPromesa = import("./libs/model-viewer.min.js")
            .catch(() => {
                // Si tu carpeta libs/ falla, intenta con el CDN
                self.ModelViewerElement.meshoptDecoderLocation =
                    "https://cdn.jsdelivr.net/npm/meshoptimizer@0.20.0/meshopt_decoder.js";
                return import("https://unpkg.com/@google/model-viewer@3.5.0/dist/model-viewer.min.js");
            })
            .catch(err => { console.warn("No se pudo cargar model-viewer:", err); modelViewerPromesa = null; });
    }
    return modelViewerPromesa;
}

// ============ FIREBASE INIT (lazy — solo si hay config) ============
let db = null;
let fbCollection = null;

async function initFirebase() {
    if (!USE_FIREBASE || db) return;
    const { initializeApp }    = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
    const { getFirestore, collection } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
    const app = initializeApp(FIREBASE_CONFIG);
    db = getFirestore(app);
    fbCollection = collection(db, "pedidos");
    console.log("Firebase conectado ✓");
}

// ============ OCASIÓN ESPECIAL ============
let ocasionEspecial = null;   // null = sin ocasión; string = tipo de celebración
let mensajePostreSorpresa = "";
let bvMensajeSeleccionado = null;   // texto fijo elegido, o null si se usó "Otro"

// ── Bienvenida: selección de ocasión ─────────────────────
function initBienvenida() {
    if (esSoloLectura) return;
    // Si ya se vio esta sesión, no mostrar de nuevo
    if (sessionStorage.getItem("menuAR_bienvenida_vista")) return;

    const modal = document.getElementById("bienvenidaModal");
    const sangria = datosSangriaOcasion();
    const precioEl = document.getElementById("bvSangriaPrecio");
    if (sangria && precioEl) precioEl.textContent = sangria.price;  
    modal.classList.add("active");

    // Botones de ocasión
    document.querySelectorAll(".bv-ocasion-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".bv-ocasion-btn").forEach(b => b.classList.remove("selected"));
            btn.classList.add("selected");
            ocasionEspecial = btn.dataset.ocasion;
            // Ir al paso 2 después de un pequeño delay para ver la selección
            setTimeout(() => mostrarObsequio(ocasionEspecial), 280);
        });
    });

    // Opciones de mensaje para el plato
    document.querySelectorAll(".bv-mensaje-opcion-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".bv-mensaje-opcion-btn").forEach(b => b.classList.remove("selected"));
            btn.classList.add("selected");
            const input = document.getElementById("bvMensajeInput");
            if (btn.dataset.msg === "__otro__") {
                bvMensajeSeleccionado = null;
                input.style.display = "block";
                input.value = "";
                input.focus();
            } else {
                bvMensajeSeleccionado = btn.dataset.msg;
                input.style.display = "none";
                input.value = "";
            }
        });
    });

    // Saltar (visita normal)
    document.getElementById("bvSkipBtn").addEventListener("click", () => {
        ocasionEspecial = null;
        cerrarBienvenida();
    });

    // Continuar desde paso 2 → va al paso 3 (oferta de sangría)
    document.getElementById("bvStep2ContinuarBtn").addEventListener("click", () => {
        const input = document.getElementById("bvMensajeInput");
        mensajePostreSorpresa = bvMensajeSeleccionado || (input.value || "").trim();
        document.getElementById("bvStep2").style.display = "none";
        document.getElementById("bvStep3").style.display = "flex";
    });

    // Paso 3: sangría opcional (sí la compra / no gracias)
    document.getElementById("bvSangriaSiBtn").addEventListener("click", () => {
        cerrarBienvenidaYRegalo();
        // Abre la sangría para que elija sabor de helado y copas antes de agregarla
        setTimeout(() => document.querySelector('.menu-card[data-ocasion="sangria"]')?.click(), 450);
    });
}

function mostrarObsequio(ocasion) {
    document.getElementById("bvStep1").style.display = "none";
    document.getElementById("bvStep2").style.display = "flex";
    document.getElementById("bvOcasionElegida").textContent =
        `Celebramos contigo: ${ocasion}`;
}

function cerrarBienvenida() {
    sessionStorage.setItem("menuAR_bienvenida_vista", "1");
    const modal = document.getElementById("bienvenidaModal");
    modal.classList.add("closing");
    setTimeout(() => { modal.classList.remove("active","closing"); }, 400);
}

function agregarPostreSorpresaDeRegalo() {
    addToCart({
        name:      "🎁 Postre Sorpresa (obsequio)",
        price:     "$0",
        priceNum:  0,
        poster:    "Images/OE_Brownie.webp",
        categoria: "postres",
        nota:      mensajePostreSorpresa || ""
    }, 1);
    updateFab();
}

function datosSangriaOcasion() {
    const card = document.querySelector('.menu-card[data-ocasion="sangria"]');
    if (!card) return null;
    return {
        name:      card.dataset.name,
        price:     card.dataset.price,
        priceNum:  parseInt(card.dataset.price.replace(/\D/g, "")) || 0,
        poster:    card.dataset.poster || "",
        categoria: card.dataset.categoria || "sangrias"
    };
}

function agregarSangriaDeOcasion() {
    const s = datosSangriaOcasion();
    if (!s) return;
    addToCart({ ...s, nota: "" }, 1);
    updateFab();
}

function cerrarBienvenidaYRegalo() {
    agregarPostreSorpresaDeRegalo();
    cerrarBienvenida();
}


// ============ MESA (desde URL o selector demo) ============
// ============ MESA (desde URL o selector demo) ============
let mesaActual = null;
let sesionMesaId = null;
let esSoloLectura = false;

function detectarMesa() {
    const params = new URLSearchParams(window.location.search);
    const mesaParam = params.get("mesa");

    // Acepta ?lectura=true o ?lectura=1
    const lecturaParam = params.get("lectura");
    const FORZAR_SOLO_LECTURA = true;   // ← en la copia de autoservicio ponlo en false
    esSoloLectura = FORZAR_SOLO_LECTURA || lecturaParam === "true" || lecturaParam === "1";

    if (esSoloLectura) {
        mesaActual = null;
        sesionMesaId = null;

        // Esto es lo importante: se aplica incluso si los elementos aún no existen
        document.body.classList.add("modo-lectura");

        ocultarSelectorDemo();
        ocultarElementosDePedido();

        console.log("Modo solo lectura activado");
        return;
    }

    if (mesaParam && !isNaN(parseInt(mesaParam))) {
        mesaActual = parseInt(mesaParam);
        mostrarBannerMesa(mesaActual);
        ocultarSelectorDemo();
        unirseASesionDeMesa(mesaActual);
    } else {
        mostrarSelectorDemo();
    }
}


function bloquearSiSoloLectura() {
    if (esSoloLectura) {
        mostrarGenericToast(
            "Esta carta es de solo lectura. Escanea el QR de tu mesa para pedir.",
            "fa-circle-info"
        );
        return true;
    }
    return false;
}

// ── SESIÓN DE MESA (mesas/{numero}) ───────────────────────
async function unirseASesionDeMesa(numeroMesa) {
    if (!numeroMesa) { sesionMesaId = null; return null; }
    const mesaKey = String(numeroMesa);

    if (USE_FIREBASE) {
        try {
            await initFirebase();
            const { doc, getDoc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
            const ref = doc(db, "mesas", mesaKey);
            const snap = await getDoc(ref);
            
            // Si la mesa existe y está ACTIVA, unir a esa sesión
            if (snap.exists() && snap.data().estado === "activa" && snap.data().sessionId) {
                sesionMesaId = snap.data().sessionId;
                return sesionMesaId;
            }
            
            // Si no existe o está "cerrada", crear NUEVA sesión
            const nuevoId = mesaKey + "_" + Date.now();
            await setDoc(ref, { 
                estado: "activa", 
                sessionId: nuevoId, 
                abierta_at: new Date().toISOString(),
                cerrada_at: null  // Limpiar campo de cierre
            });
            sesionMesaId = nuevoId;
            return sesionMesaId;
        } catch (err) {
            console.warn("No se pudo abrir/unir la sesión de mesa:", err);
            sesionMesaId = null;
            return null;
        }
    }
}

function mostrarBannerMesa(num) {
    const banner = document.getElementById("mesaBanner");
    const label  = document.getElementById("mesaLabel");
    banner.style.display = "flex";
    label.textContent = `Mesa ${num}`;
}

function ocultarSelectorDemo() {
    const sel = document.getElementById("demoSelector");
    if (sel) sel.style.display = "none";
}

function mostrarSelectorDemo() {
    if (esSoloLectura) {
        ocultarSelectorDemo();
        return;
    }

    const menuContainer = document.querySelector(".menu-container");
    if (!menuContainer || document.getElementById("demoSelector")) return;

    const div = document.createElement("div");
    div.id = "demoSelector";
    div.className = "demo-selector";
    div.innerHTML = `
        <label><i class="fa-solid fa-flask"></i> Modo prueba:</label>
        <select id="mesaSelect">
            <option value="">— Selecciona tu mesa —</option>
            <option value="1">Mesa 1</option>
            <option value="2">Mesa 2</option>
            <option value="3">Mesa 3</option>
            <option value="4">Mesa 4</option>
            <option value="5">Mesa 5</option>
            <option value="6">Mesa 6</option>
        </select>
        <span class="demo-badge">DEMO</span>
    `;

    const header = menuContainer.querySelector(".menu-header");
    if (header && header.nextSibling) {
        menuContainer.insertBefore(div, header.nextSibling);
    } else {
        menuContainer.prepend(div);
    }

    document.getElementById("mesaSelect").addEventListener("change", (e) => {
        if (e.target.value) {
            mesaActual = parseInt(e.target.value);
            mostrarBannerMesa(mesaActual);
            unirseASesionDeMesa(mesaActual);
        } else {
            mesaActual = null;
            sesionMesaId = null;
            document.getElementById("mesaBanner").style.display = "none";
        }
    });
}

function ocultarElementosDePedido() {
    ocultarSelectorDemo();

    // Botones de pedido dentro del modal 3D, hotspot y carrito
    ["orderFromModal", "orderFromHotspot", "confirmCartBtn", "confirmarPostre"]
        .forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = "none";
        });

    // Botones flotantes
    ["waiterFabWrap", "cartFab", "myOrdersFab", "carritoFlotante"]
        .forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = "none";
        });

    console.log("Modo de solo lectura activado: interfaz de pedido bloqueada.");
}

// ============ PARA LLEVAR ============
let paraLlevarActual = false;

const paraLlevarCheckbox = document.getElementById("paraLlevarCheckbox");
paraLlevarCheckbox.addEventListener("change", () => {
    paraLlevarActual = paraLlevarCheckbox.checked;
    document.getElementById("llevarToggleRow").classList.toggle("active", paraLlevarActual);
});

// ============ CARRITO ============
let cart = []; // cada item: { name, price, priceNum, poster, qty }

// Si estamos editando un pedido ya enviado, guarda su id. null = pedido nuevo.
let editingPedidoId = null;

function recalcTotal() {
    return cart.reduce((sum, item) => sum + item.priceNum * item.qty, 0);
}

// Limpia cualquier campo undefined/null antes de guardar en Firestore
// (Firestore rechaza el documento ENTERO si encuentra un solo campo undefined)
function sanitizarItem(item) {
    return {
        name:      item.name || "",
        price:     item.price || "",
        priceNum:  item.priceNum || 0,
        poster:    item.poster || "",
        categoria: item.categoria || "",
        qty:       item.qty || 1,
        nota:      item.nota || ""
    };
}

function totalItemsCount() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
}

function formatPrice(num) {
    return "$" + num.toLocaleString("es-CO");
}

function updateFab() {
    const badge = document.getElementById("cartFabBadge");
    const total = totalItemsCount();
    if (total > 0) {
        badge.textContent = total;
        badge.style.display = "flex";
    } else {
        badge.style.display = "none";
    }
}

// Agrega un item al carrito respetando la cantidad seleccionada.
// Si el plato ya está en el carrito, suma la cantidad en vez de duplicar la fila.
function addToCart(item, qty = 1) {
    if (bloquearSiSoloLectura()) return;

    qty = Math.max(1, qty);

        const existente = cart.find(i =>
        i.name === item.name && (i.nota || "") === (item.nota || "")
        );

    if (existente) {
        existente.qty += qty;
    } else {
        cart.push({ ...item, qty });
    }
}

// Ajusta la cantidad de un item ya en el carrito (por índice). Si llega a 0, se elimina.
function cambiarCantidadCarrito(index, delta) {
    if (!cart[index]) return;
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    renderCart();
    updateFab();
}

document.getElementById("cartFab").addEventListener("click", () => {
    renderCart();
    document.getElementById("cartModal").classList.add("active");
});

// ============ TOAST ============
let toastTimer = null;

function showToast(item, qty) {
    const toast = document.getElementById("toast");
    const toastImg = document.getElementById("toastImg");
    toastImg.onerror = () => { toastImg.onerror = null; toastImg.src = IMG_PLACEHOLDER; };
    toastImg.src = item.poster || IMG_PLACEHOLDER;
    document.getElementById("toastName").textContent = qty > 1 ? `${item.name} x${qty}` : item.name;
    if (toastTimer) clearTimeout(toastTimer);
    toast.classList.add("show");
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

// ============ EXTRAS RÁPIDOS (sin foto ni modelo 3D) ============
const EXTRAS = [
    { name: "Gelato (adición)",         price: 5000, icon: "fa-ice-cream" },
    { name: "Gelato premium (adición)", price: 7000, icon: "fa-star" },
    { name: "Salsa de la casa (adición)", price: 4000, icon: "fa-bottle-droplet" }
];

function renderCartExtras() {
    const box = document.getElementById("cartExtrasList");
    if (!box) return;

    box.innerHTML = EXTRAS.map(ex => {
        const enCarrito = cart.find(i => i.name === ex.name);
        const qty = enCarrito ? enCarrito.qty : 0;
        return `
            <div class="cart-extra-row">
                <div class="cart-extra-info">
                    <i class="fa-solid ${ex.icon}"></i>
                    <div>
                        <span class="cart-extra-name">${ex.name.replace(" (adición)", "")}</span>
                        <span class="cart-extra-price">${formatPrice(ex.price)}</span>
                    </div>
                </div>
                <div class="cart-extra-qty">
                    ${qty > 0 ? `
                        <button class="qty-btn cart-extra-minus" data-name="${ex.name}" type="button">−</button>
                        <span class="qty-num">${qty}</span>
                    ` : ""}
                    <button class="qty-btn cart-extra-plus" data-name="${ex.name}" data-price="${ex.price}" type="button">+</button>
                </div>
            </div>
        `;
    }).join("");

    box.querySelectorAll(".cart-extra-plus").forEach(btn => {
        btn.addEventListener("click", () => {
            addToCart({
                name:      btn.dataset.name,
                price:     formatPrice(parseInt(btn.dataset.price)),
                priceNum:  parseInt(btn.dataset.price),
                poster:    "",
                categoria: "adiciones"
            }, 1);
            renderCart();
            updateFab();
        });
    });

    box.querySelectorAll(".cart-extra-minus").forEach(btn => {
        btn.addEventListener("click", () => {
            const idx = cart.findIndex(i => i.name === btn.dataset.name);
            if (idx > -1) cambiarCantidadCarrito(idx, -1);
        });
    });
}

// ============ CARRITO: render ============
function renderCart() {
    const cartList  = document.getElementById("cartList");
    const cartTotal = document.getElementById("cartTotal");

    if (cart.length === 0) {
        cartList.innerHTML = '<p class="cart-empty">Aún no has agregado platos.</p>';
    } else {
        cartList.innerHTML = cart.map((item, index) => {
            const esAdicion = item.categoria === "adiciones";
            return `
            <div class="cart-item">
                ${esAdicion
                    ? `<div class="cart-item-icon"><i class="fa-solid fa-plus"></i></div>`
                    : `<img src="${item.poster || IMG_PLACEHOLDER}" alt="${item.name}" onerror="this.onerror=null;this.src='${IMG_PLACEHOLDER}'">`
                }
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>${item.price} c/u · ${formatPrice(item.priceNum * item.qty)}</p>
                    ${item.nota ? `<div class="cart-item-nota"><i class="fa-solid fa-pen"></i> ${item.nota}</div>` : ""}
                </div>
                <div class="cart-item-qty-control">
                    <button class="qty-btn cart-qty-minus" data-index="${index}" type="button">−</button>
                    <span class="qty-num">${item.qty}</span>
                    <button class="qty-btn cart-qty-plus" data-index="${index}" type="button">+</button>
                </div>
            </div>
        `;
        }).join("");

        cartList.querySelectorAll(".cart-qty-minus").forEach(btn => {
            btn.addEventListener("click", (e) => cambiarCantidadCarrito(parseInt(e.currentTarget.dataset.index), -1));
        });
        cartList.querySelectorAll(".cart-qty-plus").forEach(btn => {
            btn.addEventListener("click", (e) => cambiarCantidadCarrito(parseInt(e.currentTarget.dataset.index), +1));
        });
    }

    cartTotal.textContent = formatPrice(recalcTotal());
    renderCartExtras();
}

function openCartModal() {
    if (bloquearSiSoloLectura()) return;

    renderCart();
    document.getElementById("cartModal").classList.add("active");
}

// ============ GUARDAR PEDIDO ============
// Devuelve el id del pedido creado, para poder rastrearlo en "Mis pedidos".
async function guardarPedido(items, total, mesa, paraLlevar) {
    const pedido = {
        mesa:       mesa || 0,
        items:      items,
        total:      total,
        estado:     "pendiente",
        origen:     "cliente",
        ocasion:    ocasionEspecial || null,
        paraLlevar: !!paraLlevar,
        sessionId:  (mesa && !paraLlevar) ? (sesionMesaId || null) : null,
        created_at: new Date().toISOString()
    };

    if (USE_FIREBASE) {
        try {
            await initFirebase();
            const { addDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
            const ref = await addDoc(fbCollection, pedido);
            console.log("Pedido guardado en Firebase ✓");
            guardarIdMisPedidos(ref.id);
            return ref.id;
        } catch (err) {
            console.warn("Firebase falló, guardando en localStorage:", err);
        }
    }

    // Fallback local
    const id = "local_" + Date.now();
    const existentes = JSON.parse(localStorage.getItem("menuAR_pedidos") || "[]");
    existentes.push({ id, ...pedido });
    localStorage.setItem("menuAR_pedidos", JSON.stringify(existentes));
    console.log("Pedido guardado en localStorage (modo demo)");
    guardarIdMisPedidos(id);
    return id;
}

// ── MIS PEDIDOS (edición del cliente) ─────────────────────
// Recordamos, solo en esta visita (sessionStorage), qué pedidos hizo este cliente.
function guardarIdMisPedidos(id) {
    const ids = JSON.parse(sessionStorage.getItem("menuAR_misPedidosIds") || "[]");
    if (!ids.includes(id)) ids.push(id);
    sessionStorage.setItem("menuAR_misPedidosIds", JSON.stringify(ids));
}

// Trae el estado/datos actuales de un pedido puntual (Firebase o localStorage).
async function obtenerPedido(id) {
    if (USE_FIREBASE) {
        try {
            await initFirebase();
            const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
            const snap = await getDoc(doc(db, "pedidos", id));
            if (snap.exists()) return { id: snap.id, ...snap.data() };
            return null;
        } catch (err) {
            console.warn("Firebase falló al leer pedido:", err);
        }
    }
    const existentes = JSON.parse(localStorage.getItem("menuAR_pedidos") || "[]");
    return existentes.find(p => p.id === id) || null;
}

// Actualiza un pedido existente (usado al editar antes de que cocina lo empiece a preparar).
async function actualizarPedidoCliente(id, datos) {
    if (USE_FIREBASE) {
        try {
            await initFirebase();
            const { doc, updateDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
            await updateDoc(doc(db, "pedidos", id), datos);
            return true;
        } catch (err) {
            console.warn("Firebase falló al actualizar pedido:", err);
            return false;
        }
    }
    const existentes = JSON.parse(localStorage.getItem("menuAR_pedidos") || "[]");
    const idx = existentes.findIndex(p => p.id === id);
    if (idx === -1) return false;
    existentes[idx] = { ...existentes[idx], ...datos };
    localStorage.setItem("menuAR_pedidos", JSON.stringify(existentes));
    return true;
}

function estadoLabelCliente(estado) {
    return {
        pendiente:  '<i class="fa-solid fa-hourglass-half"></i> Recibido, esperando cocina',
        preparando: '<i class="fa-solid fa-fire-burner"></i> En preparación',
        listo:      '<i class="fa-solid fa-circle-check"></i> ¡Listo!',
        entregado:  '<i class="fa-solid fa-utensils"></i> Entregado',
        pagado:     '<i class="fa-solid fa-credit-card"></i> Pagado'
    }[estado] || estado;
}

async function renderMisPedidos() {
    const ids  = JSON.parse(sessionStorage.getItem("menuAR_misPedidosIds") || "[]");
    const cont = document.getElementById("myOrdersList");

    if (ids.length === 0) {
        cont.innerHTML = `<p class="myorders-empty">Aún no has hecho ningún pedido en esta visita.</p>`;
        updateMyOrdersBadge(0);
        return;
    }

    const pedidosData = (await Promise.all(ids.map(id => obtenerPedido(id)))).filter(Boolean);
    let editablesCount = 0;

    cont.innerHTML = pedidosData.slice().reverse().map(p => {
        const editable = p.estado === "pendiente";
        if (editable) editablesCount++;
        const llevarTag = p.paraLlevar ? `<span class="my-order-tag-llevar"><i class="fa-solid fa-box"></i> Para llevar</span>` : "";
        const mesaTxt   = p.paraLlevar ? "Pedido para llevar" : `Mesa ${p.mesa || "—"}`;
        return `
        <div class="my-order-card ${editable ? "" : "locked"}">
            <div class="my-order-head">
                <span class="my-order-mesa">${mesaTxt}</span>
                ${llevarTag}
            </div>
            <div class="my-order-estado">${estadoLabelCliente(p.estado)}</div>
            <div class="my-order-items">
                ${(p.items || []).map(i => `<div>• ${i.name}${i.qty > 1 ? " x" + i.qty : ""}</div>`).join("")}
            </div>
            ${editable
                ? `<button class="my-order-edit-btn" onclick="iniciarEdicionPedido('${p.id}')"><i class="fa-solid fa-pen"></i> Editar pedido</button>`
                : `<div class="my-order-locked-msg"><i class="fa-solid fa-lock"></i> Cocina ya lo está preparando, no se puede editar</div>`}
        </div>`;
    }).join("");

    updateMyOrdersBadge(editablesCount);
}

function updateMyOrdersBadge(n) {
    const badge = document.getElementById("myOrdersFabBadge");
    if (n > 0) {
        badge.textContent = n;
        badge.style.display = "flex";
    } else {
        badge.style.display = "none";
    }
}

window.iniciarEdicionPedido = async function (id) {
    const pedido = await obtenerPedido(id);
    if (!pedido) return;
    if (pedido.estado !== "pendiente") {
        mostrarGenericToast("Cocina ya empezó a preparar este pedido, no se puede editar.", "fa-lock");
        renderMisPedidos();
        return;
    }

    editingPedidoId = id;
    cart = (pedido.items || []).map(i => ({ ...i }));
    paraLlevarActual = !!pedido.paraLlevar;
    paraLlevarCheckbox.checked = paraLlevarActual;
    document.getElementById("llevarToggleRow").classList.toggle("active", paraLlevarActual);

    document.getElementById("myOrdersModal").classList.remove("active");
    document.querySelector(".cart-title").textContent = "Editar tu pedido";
    document.getElementById("confirmCartBtn").textContent = "Guardar cambios";
    renderCart();
    document.getElementById("cartModal").classList.add("active");
};

function salirModoEdicion() {
    editingPedidoId = null;
    document.querySelector(".cart-title").textContent = "Tu pedido";
    document.getElementById("confirmCartBtn").textContent = "Confirmar pedido";
}

async function guardarEdicionPedido() {
    if (cart.length === 0) {
        alert("Tu pedido no puede quedar vacío. Si deseas cancelarlo, llama al mesero.");
        return;
    }

    // Volver a verificar el estado justo antes de guardar, por si cocina ya empezó.
    const pedidoActual = await obtenerPedido(editingPedidoId);
    if (!pedidoActual || pedidoActual.estado !== "pendiente") {
        alert("Este pedido ya se empezó a preparar en cocina, así que no se pudieron guardar los cambios.");
        cartModal.classList.remove("active");
        salirModoEdicion();
        cart = [];
        updateFab();
        renderMisPedidos();
        return;
    }

    const itemsParaGuardar = cart.map(sanitizarItem);
    const total = formatPrice(recalcTotal());

    const ok = await actualizarPedidoCliente(editingPedidoId, {
        items:      itemsParaGuardar,
        total:      total,
        paraLlevar: !!paraLlevarActual,
        editado_at: new Date().toISOString()
    });

    cartModal.classList.remove("active");
    salirModoEdicion();
    cart = [];
    paraLlevarActual = false;
    paraLlevarCheckbox.checked = false;
    document.getElementById("llevarToggleRow").classList.remove("active");
    updateFab();

    mostrarGenericToast(
        ok ? "Cambios guardados en tu pedido" : "No se pudieron guardar los cambios, intenta de nuevo",
        ok ? "fa-circle-check" : "fa-triangle-exclamation"
    );
    renderMisPedidos();
}

document.getElementById("myOrdersFab").addEventListener("click", () => {
    renderMisPedidos();
    document.getElementById("myOrdersModal").classList.add("active");
});
document.getElementById("closeMyOrdersBtn").addEventListener("click", () => {
    document.getElementById("myOrdersModal").classList.remove("active");
});

// ============ TOAST GENÉRICO ============
let genericToastTimer = null;
function mostrarGenericToast(msg, icon = "fa-bell") {
    const toast = document.getElementById("genericToast");
    document.getElementById("genericToastIcon").className = "fa-solid " + icon;
    document.getElementById("genericToastMsg").textContent = msg;
    if (genericToastTimer) clearTimeout(genericToastTimer);
    toast.classList.add("show");
    genericToastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

// Refresca en segundo plano el estado de "mis pedidos" (para que se bloquee
// automáticamente la edición apenas cocina marque "preparando").
setInterval(() => {
    if (document.hidden) return;   // pestaña en segundo plano: no gastar batería ni datos
    const ids = JSON.parse(sessionStorage.getItem("menuAR_misPedidosIds") || "[]");
    if (ids.length > 0) renderMisPedidos();
}, 15000);

// ============ NAVEGACIÓN ============
const navButtons   = document.querySelectorAll(".nav-btn");
const views        = document.querySelectorAll(".view");
// const hotspotModel = document.getElementById("hotspotImage"); // desactivado — vista hotspot en pausa

function switchView(viewId) {
    navButtons.forEach(b => b.classList.remove("active"));
    views.forEach(v => v.classList.remove("active"));
    const btn  = document.querySelector(`.nav-btn[data-view="${viewId}"]`);
    if (btn) btn.classList.add("active");
    const view = document.getElementById(viewId);
    if (view) {
        view.classList.add("active");
        if (viewId === "view-menu") {
            view.querySelectorAll(".menu-card").forEach((card, i) => {
                card.classList.remove("animate__fadeInUp");
                void card.offsetWidth;
                card.style.animationDelay = (i * 0.05) + "s";
                card.classList.add("animate__fadeInUp");
            });
        }
    }

    // Mostrar u ocultar FABs según la vista activa
    const enMenu = viewId === "view-menu" && !esSoloLectura;   // en modo lectura nunca se muestran
    const waiter = document.getElementById("waiterFabWrap");
    const cart   = document.getElementById("cartFab");
    const orders = document.getElementById("myOrdersFab");
    if (waiter) waiter.style.display = enMenu ? "flex" : "none";
    if (cart)   cart.style.display   = enMenu ? "flex" : "none";
    if (orders) orders.style.display = enMenu ? "flex" : "none";
}

/* function playHotspotAnimation() {
    const play = () => { hotspotModel.currentTime = 0; hotspotModel.play({ repetitions: 1 }); };
    if (hotspotModel.loaded) play();
    else hotspotModel.addEventListener("load", play, { once: true });
} */

navButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        switchView(btn.dataset.view);
        // if (btn.dataset.view === "view-hotspot") playHotspotAnimation(); // desactivado
    });
});

// hotspotModel.addEventListener("finished", () => hotspotModel.pause()); // desactivado

// ============ MODAL 3D / AR ============
const modal3D          = document.getElementById("3dModal");
const closeModalBtn    = document.getElementById("closeModalBtn");
const modelViewerModal = document.getElementById("modelViewer");
const modalPosterImg   = document.getElementById("modalPosterImg");
const dishTitle        = document.querySelector(".dish-title");
const dishPrice        = document.querySelector(".dish-price");
const storyToggle      = document.getElementById("storyToggle");
const storyCard        = document.getElementById("storyCard");
const dishStory        = storyCard.querySelector(".dish-story");

// Muestra el modelo 3D del plato (o solo su foto si no tiene modelo) y SIEMPRE
// suelta antes el modelo anterior, para que nunca se quede pegado el de otro plato.
function mostrarModeloEnModal(card, sinModelo) {
    const poster = card.dataset.poster || "";
    const esComingSoon = card.classList.contains("coming-soon");

    modelViewerModal.removeAttribute("src");
    modelViewerModal.removeAttribute("ios-src");
    modelViewerModal.removeAttribute("poster");

    if (sinModelo) {
        modelViewerModal.style.display = "none";
        const verFoto = poster && !esComingSoon;   // en "coming soon" se ve el placeholder
        if (verFoto) modalPosterImg.src = poster;
        modalPosterImg.style.display = verFoto ? "block" : "none";
        return;
    }

    modelViewerModal.style.display = "";
    modalPosterImg.src = poster;
    modalPosterImg.style.display = poster ? "block" : "none";   // foto mientras carga el 3D
    cargarModelViewer();
    modelViewerModal.setAttribute("poster", poster);
    if (card.dataset.iosModel) modelViewerModal.setAttribute("ios-src", card.dataset.iosModel);
    modelViewerModal.setAttribute("src", card.dataset.model);
    clearTimeout(timerModelo);
    timerModelo = setTimeout(modeloAFoto, TIEMPO_MAX_MODELO);
}

let timerModelo = null;
const TIEMPO_MAX_MODELO = 10000;   // 10 s: si no carga, se queda la foto

function modeloAFoto() {
    clearTimeout(timerModelo);
    modelViewerModal.removeAttribute("src");        // corta la descarga
    modelViewerModal.removeAttribute("ios-src");
    modelViewerModal.style.display = "none";
    if (modalPosterImg.src) modalPosterImg.style.display = "block";
    document.querySelector(".ar-invite")?.classList.add("hidden-coming-soon");
}

modelViewerModal.addEventListener("load", () => {
    clearTimeout(timerModelo);
    modalPosterImg.style.display = "none";
});
modelViewerModal.addEventListener("error", modeloAFoto);

function cerrarModal3D() {
    modal3D.classList.remove("active");
    clearTimeout(timerModelo);
    modelViewerModal.removeAttribute("src");   // libera el modelo de la memoria del celular
    modelViewerModal.removeAttribute("ios-src");
}

let activeItem = null;
let activeCard = null;
const eleccion = { papa: null, sabor: null, hielo: null, azucar: null, coco: null,
                   salsa: null, helado: null, copas: null, adiciones: [] };
let ensaladaSeleccionada = "si"; // "si" o "no"
let modalQty   = 1;
// let hotspotQty = 1; // desactivado — vista hotspot en pausa

function renderModalQty() {
    document.getElementById("modalQtyNum").textContent = modalQty;
}

document.getElementById("modalQtyMinus").addEventListener("click", () => {
    modalQty = Math.max(1, modalQty - 1);
    renderModalQty();
});
document.getElementById("modalQtyPlus").addEventListener("click", () => {
    modalQty = Math.min(20, modalQty + 1);
    renderModalQty();
});

/* function renderHotspotQty() {
    document.getElementById("hotspotQtyNum").textContent = hotspotQty;
}
document.getElementById("hotspotQtyMinus").addEventListener("click", () => {
    hotspotQty = Math.max(1, hotspotQty - 1);
    renderHotspotQty();
});
document.getElementById("hotspotQtyPlus").addEventListener("click", () => {
    hotspotQty = Math.min(20, hotspotQty + 1);
    renderHotspotQty();
}); */

// ============ SELECTOR DE VARIANTE (tamaño / presentación) ============
const variantPicker      = document.getElementById("variantPicker");
const variantPickerLabel = document.getElementById("variantPickerLabel");
const variantOptionsBox  = document.getElementById("variantOptions");

// Pinta los botones de variante para la tarjeta actual y selecciona uno por defecto.
function renderVariantPicker(card) {
    const raw = card.dataset.variantOptions;

    if (!raw) {
        variantPicker.style.display = "none";
        variantOptionsBox.innerHTML = "";
        return;
    }

    let opciones;
    try {
        opciones = JSON.parse(raw);
    } catch (e) {
        console.warn("data-variant-options inválido en:", card.dataset.name, e);
        variantPicker.style.display = "none";
        return;
    }

    variantPickerLabel.textContent = card.dataset.variantLabel || "Elige una opción";
    variantOptionsBox.innerHTML = opciones.map((op, i) => `
        <button type="button" class="variant-btn${i === 0 ? " active" : ""}"
                data-label="${op.label}" data-price="${op.price}">
            ${op.label}
            <span class="variant-btn-price">${formatPrice(op.price)}</span>
        </button>
    `).join("");

    variantPicker.style.display = "block";

    // Aplica la primera opción como selección inicial.
    seleccionarVariante(card.dataset.name, opciones[0]);
}

function renderEnsaladaPicker(card) {
    const picker = document.getElementById("ensaladaPicker");
    if (card.dataset.conEnsalada !== "si") {
        picker.style.display = "none";
        return;
    }
    picker.style.display = "block";
    ensaladaSeleccionada = "si";
    picker.querySelectorAll(".ensalada-btn").forEach(b =>
        b.classList.toggle("active", b.dataset.value === "si")
    );
}

document.getElementById("ensaladaPicker").addEventListener("click", (e) => {
    const btn = e.target.closest(".ensalada-btn");
    if (!btn) return;
    document.querySelectorAll("#ensaladaPicker .ensalada-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    ensaladaSeleccionada = btn.dataset.value;
});

// ============ PAPAS / SABOR DE JUGO / HIELO ============
const NOMBRE_PAPA = { casco: "Papa casco", cocida: "Papa cocida", francesa: "Papa francesa" };

function pintarChips(boxId, opciones, clave, porDefecto = null) {
    if (!opciones.includes(eleccion[clave])) eleccion[clave] = porDefecto;
    document.getElementById(boxId).innerHTML = opciones.map(o => `
        <button type="button" class="variant-btn${o === eleccion[clave] ? " active" : ""}"
                data-clave="${clave}" data-valor="${o}">${o}</button>
    `).join("");
}

function renderPapasPicker(card) {
    const picker = document.getElementById("papasPicker");
    const lista = (card.dataset.papas || "").split(",").map(s => s.trim()).filter(Boolean);
    picker.classList.remove("falta");
    if (lista.length === 0) { picker.style.display = "none"; return; }
    pintarChips("papasOptions", lista.map(k => NOMBRE_PAPA[k] || k), "papa");
    picker.style.display = "block";
}

// Los sabores cambian según la presentación (agua / leche)
function renderSaboresJugo(labelVariante) {
    const picker = document.getElementById("saborJugoPicker");
    picker.classList.remove("falta");
    let lista = null;
    try {
        const mapa = JSON.parse(activeCard?.dataset.saboresVariante || "null");
        lista = mapa && mapa[labelVariante];
    } catch (e) { console.warn("data-sabores-variante inválido", e); }
    if (!lista) { eleccion.sabor = null; picker.style.display = "none"; return; }
    pintarChips("saborJugoOptions", lista, "sabor");
    picker.style.display = "block";
}

function renderHieloPicker(card) {
    const picker = document.getElementById("hieloPicker");
    if (card.dataset.hielo !== "si") { picker.style.display = "none"; return; }
    pintarChips("hieloOptions", ["Con hielo", "Sin hielo"], "hielo", "Con hielo");
    document.getElementById("hieloAviso").style.display = "none";
    picker.style.display = "block";
}

document.getElementById("extraPickers").addEventListener("click", (e) => {
    const btn = e.target.closest(".variant-btn");
    if (!btn) return;
    eleccion[btn.dataset.clave] = btn.dataset.valor;
    btn.parentElement.querySelectorAll(".variant-btn").forEach(b => b.classList.toggle("active", b === btn));
    btn.closest(".variant-picker").classList.remove("falta");
    if (btn.dataset.clave === "hielo") {
        document.getElementById("hieloAviso").style.display =
            btn.dataset.valor === "Sin hielo" ? "block" : "none";
    }
});
// Extras que dependen de la variante elegida (ej. limonada: azúcar solo en Natural, coco solo en De coco)
const EXTRAS_DEF = {
    azucar: { pickerId: "azucarPicker", boxId: "azucarOptions",
              opciones: ["Con azúcar", "Sin azúcar"],               defecto: "Con azúcar" },
    coco:   { pickerId: "cocoPicker",   boxId: "cocoOptions",
              opciones: ["Con coco rallado", "Sin coco rallado"],   defecto: "Con coco rallado" }
};

function renderExtrasVariante(labelVariante) {
    let activos = [];
    try {
        const mapa = JSON.parse(activeCard?.dataset.extrasVariante || "null");
        activos = (mapa && mapa[labelVariante]) || [];
    } catch (e) { console.warn("data-extras-variante inválido", e); }

    Object.entries(EXTRAS_DEF).forEach(([clave, d]) => {
        const picker = document.getElementById(d.pickerId);
        if (!activos.includes(clave)) {
            eleccion[clave] = null;
            picker.style.display = "none";
            return;
        }
        pintarChips(d.boxId, d.opciones, clave, d.defecto);
        picker.style.display = "block";
    });
}

// ── Salsa de las copas de helado ──
const SALSAS = ["De la casa", "Baileys", "Caramelo salado", "Ganache de chocolate", "Ninguna"];
const NOMBRE_SALSA = {
    "De la casa":           "Salsa de la casa",
    "Baileys":              "Salsa Baileys",
    "Caramelo salado":      "Salsa de caramelo salado",
    "Ganache de chocolate": "Salsa ganache de chocolate",
    "Ninguna":              "Sin salsa"
};
function renderSalsaPicker(card) {
    const picker = document.getElementById("salsaPicker");
    picker.classList.remove("falta");
    if (card.dataset.salsa !== "si") { picker.style.display = "none"; return; }
    pintarChips("salsaOptions", SALSAS, "salsa");
    picker.style.display = "block";
}

// ── ADICIONES dentro del plato (toppings extra con costo, con contador) ──
const ADICIONES_GELATO = [
    { id: "stracciatella",      label: "Stracciatella",          price: 5000 },
    { id: "chocolate-light",    label: "Chocolate light",        price: 5000 },
    { id: "pistacho-primavera", label: "Pistacho primavera",     price: 7000 },
    { id: "angelo-blue",        label: "Angelo blue",            price: 5000 },
    { id: "maracuya-biscotto",  label: "Maracuyá biscotto dark", price: 5000 },
    { id: "vainilla-dietetica", label: "Vainilla dietética",     price: 5000 },
    { id: "vainilla",           label: "Vainilla",               price: 5000 },
    { id: "brownie",            label: "Brownie",                price: 5000 },
    { id: "yogurt-amarena",     label: "Yogurt con amarena",     price: 5000 },
    { id: "oreo",               label: "Oreo",                   price: 7000 },
    { id: "gelato-extra",       label: "Bola de gelato extra",   price: 5000 },
    { id: "gelato-premium",     label: "Bola de gelato premium", price: 7000 },
];

// Las 3 salsas de la casa — las prepara el bar, así que lo dejamos explícito en el nombre
const ADICIONES_SALSA = [
    { id: "salsa-ganache",   label: "Ganache de chocolate", price: 4000, bar: true },
    { id: "salsa-baileys",   label: "Baileys",              price: 4000, bar: true },
    { id: "salsa-caramelo",  label: "Caramelo salado",      price: 4000, bar: true },
];

const ADICIONES = [...ADICIONES_GELATO, ...ADICIONES_SALSA];

// Categorías donde tiene sentido ofrecer adiciones — no toca ninguna tarjeta del HTML
const CATEGORIAS_CON_ADICION = ["postres", "gelatos", "copas-helado", "crepes", "mini-wafles"];

// eleccion.adiciones ahora es un objeto { id: cantidad }, no un array
function totalAdiciones() {
    return Object.entries(eleccion.adiciones || {}).reduce((sum, [id, qty]) => {
        const a = ADICIONES.find(x => x.id === id);
        return sum + (a && qty > 0 ? a.price * qty : 0);
    }, 0);
}

function filaAdicion(a) {
    return `
        <div class="adicion-row" data-adicion-id="${a.id}">
            <div class="adicion-row-info">
                <span class="adicion-row-label">${a.label}</span>
                <span class="adicion-row-price">+${formatPrice(a.price)} c/u</span>
            </div>
            <div class="qty-control">
                <button type="button" class="qty-btn adicion-minus">−</button>
                <span class="qty-num" id="adicionQty-${a.id}">0</span>
                <button type="button" class="qty-btn adicion-plus">+</button>
            </div>
        </div>`;
}

function renderAdicionesPicker(card) {
    const picker = document.getElementById("adicionesPicker");
    eleccion.adiciones = {};
    if (!CATEGORIAS_CON_ADICION.includes(card.dataset.categoria)) {
        picker.style.display = "none";
        return;
    }
    document.getElementById("adicionesOptions").innerHTML = `
        <div class="adiciones-subheader">🍦 Bolas de gelato</div>
        ${ADICIONES_GELATO.map(filaAdicion).join("")}
        <div class="adiciones-subheader">🍫 Salsas de la casa
        </div>
        ${ADICIONES_SALSA.map(filaAdicion).join("")}
    `;
    picker.style.display = "block";
}

document.getElementById("adicionesOptions").addEventListener("click", (e) => {
    const btnMas   = e.target.closest(".adicion-plus");
    const btnMenos = e.target.closest(".adicion-minus");
    if (!btnMas && !btnMenos) return;

    const row = e.target.closest(".adicion-row");
    const id  = row.dataset.adicionId;
    const actual = eleccion.adiciones[id] || 0;
    const nueva  = btnMas ? Math.min(10, actual + 1) : Math.max(0, actual - 1);

    eleccion.adiciones[id] = nueva;
    document.getElementById(`adicionQty-${id}`).textContent = nueva;
    row.classList.toggle("activo", nueva > 0);
});

// ── Sabor del helado de la sangría (todos los gelatos menos pistacho y oreo) ──
function renderHeladoSangriaPicker(card) {
    const picker = document.getElementById("heladoSangriaPicker");
    picker.classList.remove("falta");
    if (card.dataset.heladoSangria !== "si") { picker.style.display = "none"; return; }
    const sabores = saboresDelMenu().filter(s => !/pistacho|oreo/i.test(s));
    pintarChips("heladoSangriaOptions", sabores, "helado");
    picker.style.display = "block";
}

// ── Contador de copas (sangrías) ──
const COPAS_MIN = 1, COPAS_MAX = 10, COPAS_DEFECTO = 6;

function pintarCopas() {
    const n = eleccion.copas;
    document.getElementById("copasNum").textContent   = n;
    document.getElementById("copasLabel").textContent = n === 1 ? "copa" : "copas";
    document.getElementById("copasMinus").disabled    = n <= COPAS_MIN;
    document.getElementById("copasPlus").disabled     = n >= COPAS_MAX;
    document.getElementById("copasVasos").innerHTML = Array.from({ length: COPAS_MAX }, (_, i) =>
        `<span class="${i < n ? "on" : ""}">🥂</span>`).join("");
}
function renderCopasPicker(card) {
    const picker = document.getElementById("copasPicker");
    if (card.dataset.copas !== "si") { eleccion.copas = null; picker.style.display = "none"; return; }
    eleccion.copas = COPAS_DEFECTO;
    pintarCopas();
    picker.style.display = "block";
}
document.getElementById("copasMinus").addEventListener("click", () => {
    eleccion.copas = Math.max(COPAS_MIN, (eleccion.copas || COPAS_DEFECTO) - 1);
    pintarCopas();
});
document.getElementById("copasPlus").addEventListener("click", () => {
    eleccion.copas = Math.min(COPAS_MAX, (eleccion.copas || COPAS_DEFECTO) + 1);
    pintarCopas();
});


// Devuelve el texto a pegar al nombre (" · Mango · Papa casco"), "" si no hay nada
// que elegir, o null si falta una elección obligatoria (y la marca en rojo).
// Devuelve el texto a pegar al nombre (" · Mango · Papa casco"), "" si no hay nada
// que elegir, o null si falta una elección obligatoria (y la marca en rojo).
function sufijoDeElecciones() {
    const visible = id => document.getElementById(id).style.display !== "none";

    const OBLIGATORIOS = [
        { id: "papasPicker",         clave: "papa",   msg: "Elige el tipo de papa" },
        { id: "saborJugoPicker",     clave: "sabor",  msg: "Elige el sabor del jugo" },
        { id: "salsaPicker",         clave: "salsa",  msg: "Elige la salsa (o “Ninguna”)" },
        { id: "heladoSangriaPicker", clave: "helado", msg: "Elige el sabor del helado" }
    ];
    const faltan = OBLIGATORIOS.filter(o => visible(o.id) && !eleccion[o.clave]);
    if (faltan.length) {
        faltan.forEach(o => document.getElementById(o.id).classList.add("falta"));
        document.getElementById(faltan[0].id).scrollIntoView({ behavior: "smooth", block: "center" });
        mostrarGenericToast(faltan[0].msg, "fa-circle-exclamation");
        return null;
    }

    const partes = [];
    if (visible("saborJugoPicker")     && eleccion.sabor)  partes.push(eleccion.sabor);
    if (visible("heladoSangriaPicker") && eleccion.helado) partes.push(`Helado de ${eleccion.helado}`);
    if (visible("papasPicker")         && eleccion.papa)   partes.push(eleccion.papa);
    if (visible("salsaPicker")         && eleccion.salsa)  partes.push(NOMBRE_SALSA[eleccion.salsa] || eleccion.salsa);
    if (visible("hieloPicker")         && eleccion.hielo)  partes.push(eleccion.hielo);
    if (visible("azucarPicker")        && eleccion.azucar) partes.push(eleccion.azucar);
    if (visible("cocoPicker")          && eleccion.coco)   partes.push(eleccion.coco);
    if (visible("copasPicker")         && eleccion.copas)  partes.push(`${eleccion.copas} ${eleccion.copas === 1 ? "copa" : "copas"}`);
    if (visible("adicionesPicker") && eleccion.adiciones && Object.keys(eleccion.adiciones).length) {
        const textoAdiciones = Object.entries(eleccion.adiciones)
            .filter(([, qty]) => qty > 0)
            .map(([id, qty]) => {
                const a = ADICIONES.find(x => x.id === id);
                if (!a) return "";
                const nombre = a.bar ? `Salsa ${a.label} (bar)` : a.label;
                return qty > 1 ? `${qty}x ${nombre}` : `+ ${nombre}`;
            })
            .filter(Boolean)
            .join(", ");
        if (textoAdiciones) partes.push(textoAdiciones);
    }
    return partes.length ? " · " + partes.join(" · ") : "";
}

// Actualiza activeItem (nombre + precio) según la variante elegida.
function seleccionarVariante(baseName, opcion) {
    if (!activeItem) return;
    activeItem.name     = `${baseName} (${opcion.label})`;
    activeItem.price    = formatPrice(opcion.price);
    activeItem.priceNum = opcion.price;
    dishPrice.textContent = activeItem.price;
    renderSaboresJugo(opcion.label);
    renderExtrasVariante(opcion.label);   // ← NUEVA
}

// Click en cualquier botón de variante (delegado, porque los botones se recrean cada vez).
variantOptionsBox.addEventListener("click", (e) => {
    const btn = e.target.closest(".variant-btn");
    if (!btn || !activeItem) return;

    variantOptionsBox.querySelectorAll(".variant-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    // El nombre base es el que quedó guardado al abrir el modal (sin sufijo de variante).
    seleccionarVariante(activeItem.baseName, { label: btn.dataset.label, price: parseInt(btn.dataset.price) });
});

document.querySelectorAll(".open-3d").forEach(card => {
    card.addEventListener("click", () => {
        activeCard = card;
        eleccion.papa = eleccion.sabor = eleccion.hielo = eleccion.azucar = eleccion.coco =
        eleccion.salsa = eleccion.helado = eleccion.copas = null;
        eleccion.adiciones = {};
        activeItem = {
            name:      card.dataset.name,
            baseName:  card.dataset.name,
            price:     card.dataset.price,
            poster:    card.dataset.poster || "",
            priceNum:  parseInt(card.dataset.price.replace(/\D/g, "")),
            categoria: card.dataset.categoria || ""
        };

        // Si el plato aún no tiene foto/modelo real, muestra el placeholder en el modal
        const esComingSoon = card.classList.contains("coming-soon");
        const sinModelo    = esComingSoon || !card.dataset.model || DESACTIVAR_3D;
        modal3D.querySelector(".model-stage").classList.toggle("coming-soon", esComingSoon);
        document.querySelector(".ar-invite").classList.toggle("hidden-coming-soon", sinModelo);
        mostrarModeloEnModal(card, sinModelo);

        
        dishTitle.textContent  = card.dataset.name;
        dishPrice.textContent  = card.dataset.price;
        dishStory.textContent  = card.dataset.story;
        storyCard.classList.remove("active");
        // En solo lectura los ingredientes van debajo del precio (no sobre la foto)
        if (esSoloLectura && storyCard.previousElementSibling !== dishPrice) dishPrice.after(storyCard);

        renderSaboresJugo(null);      // oculta el selector de sabores; la variante lo vuelve a mostrar
        renderExtrasVariante(null);   // ← NUEVA
        renderVariantPicker(card);

        renderEnsaladaPicker(card);
        renderPapasPicker(card);
        renderHieloPicker(card);
        renderSalsaPicker(card);            // ← NUEVA
        renderHeladoSangriaPicker(card);    // ← NUEVA
        renderCopasPicker(card);            // ← NUEVA
        renderAdicionesPicker(card); // ← NUEVA

        modalQty = 1;
        renderModalQty();

        document.getElementById("modalQtyLabel").textContent =
        card.dataset.copas === "si" ? "Jarras" : "Cantidad";   // ← NUEVA

        const content = modal3D.querySelector(".modal-content");
        content.classList.remove("animate__slideInUp");
        void content.offsetWidth;
        content.classList.add("animate__animated", "animate__slideInUp", "animate__faster");
        modal3D.classList.add("active");
    });
});

closeModalBtn.addEventListener("click", cerrarModal3D);
modal3D.addEventListener("click", e => { if (e.target === modal3D) cerrarModal3D(); });
storyToggle.addEventListener("click", () => storyCard.classList.toggle("active"));

document.getElementById("arLaunchBtn").addEventListener("click", () => {
    document.getElementById("nativeArBtn")?.click();
});

// ============ SABOR DE HELADO (solo Torta de Chocolate) ============
const PLATOS_CON_SABOR = ["Torta de Chocolate"];
const necesitaSabor = (nombre) => PLATOS_CON_SABOR.includes(nombre);

// Los sabores salen de las tarjetas de gelatos del menú
function saboresDelMenu() {
    return [...document.querySelectorAll('.menu-card[data-categoria="gelatos"]')]
        .filter(c => c.dataset.variantOptions
                  && !c.classList.contains("coming-soon")
                  && !/premium/i.test(c.dataset.name))
        .map(c => c.dataset.name);
}

let saborCallback = null;
function pedirSaborHelado(callback) {
    saborCallback = callback;
    document.getElementById("saborOpciones").innerHTML = saboresDelMenu().map(s =>
        `<button type="button" class="variant-btn" data-sabor="${s}">${s}</button>`
    ).join("");
    document.getElementById("saborModal").classList.add("active");
}
document.getElementById("saborOpciones").addEventListener("click", (e) => {
    const btn = e.target.closest(".variant-btn");
    if (!btn) return;
    const cb = saborCallback;
    saborCallback = null;
    document.getElementById("saborModal").classList.remove("active");
    if (cb) cb(btn.dataset.sabor);
});
document.getElementById("saborCancelarBtn").addEventListener("click", () => {
    saborCallback = null;
    document.getElementById("saborModal").classList.remove("active");
});

// ============ ¡LO QUIERO! — modal 3D ============
function confirmarDesdeModal3D(sabor) {
    if (!activeItem) return;
    let nota = "";
    if (document.getElementById("ensaladaPicker").style.display !== "none") {
        const sufijo = ensaladaSeleccionada === "no" ? "Sin ensalada" : "Con ensalada";
        nota = nota ? `${nota} · ${sufijo}` : sufijo;
    }
    const item = { ...activeItem, nota };
    if (sabor) item.name = `${activeItem.baseName} · helado de ${sabor}`;
    item.name += sufijoDeElecciones() || "";

    // ← NUEVO: suma el costo de las adiciones elegidas
    const extraAdiciones = totalAdiciones();
    if (extraAdiciones > 0) {
        item.priceNum += extraAdiciones;
        item.price = formatPrice(item.priceNum);
    }

    addToCart(item, modalQty);
    cerrarModal3D();
    updateFab();
    showToast(item, modalQty);
    openCartModal();
    modalQty = 1;
    renderModalQty();
}

document.getElementById("orderFromModal").addEventListener("click", () => {
    if (!activeItem) return;
    if (sufijoDeElecciones() === null) return;   // falta elegir papa o sabor
    if (necesitaSabor(activeItem.baseName)) {
        pedirSaborHelado(sabor => confirmarDesdeModal3D(sabor));
    } else {
        confirmarDesdeModal3D(null);
    }
});

// ============ ¡LO QUIERO! — hotspot ============
/* document.getElementById("orderFromHotspot").addEventListener("click", () => {
    const nota = document.getElementById("hotspotNoteInput").value.trim();
    const item = { name: "Hamburguesa Insignia", price: "$38.000", poster: "Images/burguer.webp", priceNum: 38000, categoria: "hamburguesas", nota };
    addToCart(item, hotspotQty);
    updateFab();
    showToast(item, hotspotQty);
    openCartModal();
    hotspotQty = 1;
    renderHotspotQty();
    document.getElementById("hotspotNoteInput").value = "";
}); */

// ============ MODAL CARRITO ============
const cartModal = document.getElementById("cartModal");

document.getElementById("closeCartBtn").addEventListener("click", () => {
    cartModal.classList.remove("active");
    if (editingPedidoId) { salirModoEdicion(); cart = []; updateFab(); }
    switchView("view-menu");
});

document.getElementById("keepBrowsingBtn").addEventListener("click", () => {
    cartModal.classList.remove("active");
    if (editingPedidoId) { salirModoEdicion(); cart = []; updateFab(); }
    switchView("view-menu");
});

document.getElementById("confirmCartBtn").addEventListener("click", () => {
    if (cart.length === 0) return;
    if (editingPedidoId) {
        guardarEdicionPedido();
        return;
    }
    // Antes de confirmar, preguntar por postre
    cartModal.classList.remove("active");
    mostrarModalPostre();
});

// ============ CATEGORÍAS POR TIPO (para decidir qué ofrecer al cerrar el pedido) ============
const CATEGORIAS_BEBIDA = ["bebidas", "cocteles", "sangrias", "licores", "sodas", "bebidas-calientes", "cervezas"];
const CATEGORIAS_COMIDA = ["platos-fuertes", "infantil", "pastas", "parrilla", "de-autor", "tablas", "hamburguesas", "ensaladas", "entradas"];
const CATEGORIAS_POSTRE = ["postres", "gelatos", "copas-helado", "crepes", "mini-wafles"];

// Decide qué ofrecer al cerrar el pedido:
// - si hay comida   → postre   (como siempre)
// - si solo bebidas → plato fuerte
// - si solo postre/dulce → cóctel
function determinarModoCierre() {
    const tieneComida = cart.some(i => CATEGORIAS_COMIDA.includes(i.categoria));
    const tieneBebida = cart.some(i => CATEGORIAS_BEBIDA.includes(i.categoria));
    const tienePostre = cart.some(i => CATEGORIAS_POSTRE.includes(i.categoria));

    if (tieneComida) return "postre";
    if (tieneBebida) return "salado";
    if (tienePostre) return "bebida";
    return "postre";
}
// ── Modal postre ─────────────────────────────────────────
function mostrarModalPostre() {
    const modo = determinarModoCierre();

    document.getElementById("postreOpciones").style.display = modo === "postre" ? "flex" : "none";
    document.getElementById("saladoOpciones").style.display = modo === "salado" ? "flex" : "none";
    document.getElementById("bebidaOpciones").style.display = modo === "bebida" ? "flex" : "none";

    const textos = {
        postre: { emoji: "🍰", titulo: "¿Cerramos con algo dulce?", sub: "Nuestros postres estrella para el final perfecto", saltar: "No gracias, confirmar sin postre" },
        salado: { emoji: "🔥", titulo: "¿Empezamos con algo delicioso?", sub: "Nuestros platos más pedidos, para acompañar tus bebidas", saltar: "No gracias, confirmar pedido" },
        bebida: { emoji: "🥂", titulo: "¿Brindamos por esto?", sub: "El cóctel perfecto para acompañar tu postre", saltar: "No gracias, confirmar pedido" }
    };
    const t = textos[modo];
    document.getElementById("postreEmoji").textContent = t.emoji;
    document.getElementById("postreTitulo").textContent = t.titulo;
    document.getElementById("postreSubtitulo").textContent = t.sub;
    document.getElementById("postreSaltarBtn").textContent = t.saltar;

    document.getElementById("postreModal").classList.add("active");
}

document.querySelectorAll(".salado-elegir-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        const card = btn.closest(".postre-card");
        const item = {
            name:      card.dataset.name || "",
            price:     card.dataset.price || "",
            priceNum:  parseInt(card.dataset.pricenum) || 0,
            poster:    card.dataset.poster || "",
            categoria: card.dataset.categoria || "platos-fuertes",
            nota:      ""
        };
        addToCart(item, 1);
        updateFab();
        document.getElementById("postreModal").classList.remove("active");
        confirmarPedidoFinal();
    });
});

document.querySelectorAll(".bebida-elegir-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        const card = btn.closest(".postre-card");
        const item = {
            name:      card.dataset.name || "",
            price:     card.dataset.price || "",
            priceNum:  parseInt(card.dataset.pricenum) || 0,
            poster:    card.dataset.poster || "",
            categoria: card.dataset.categoria || "cocteles",
            nota:      ""
        };
        addToCart(item, 1);
        updateFab();
        document.getElementById("postreModal").classList.remove("active");
        confirmarPedidoFinal();
    });
});

document.querySelectorAll("#postreOpciones .postre-elegir-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        const card = btn.closest(".postre-card");
        const item = {
            name:      card.dataset.name || "",
            price:     card.dataset.price || "",
            priceNum:  parseInt(card.dataset.pricenum) || 0,
            poster:    card.dataset.poster || "",
            categoria: card.dataset.categoria || "postres",
            nota:      ""
        };
        const agregar = (sabor) => {
            if (sabor) item.name = `${item.name} · helado de ${sabor}`;
            addToCart(item, 1);
            updateFab();
            document.getElementById("postreModal").classList.remove("active");
            confirmarPedidoFinal();
        };
        if (necesitaSabor(item.name)) pedirSaborHelado(agregar);
        else agregar(null);
    });
});

document.getElementById("postreSaltarBtn").addEventListener("click", () => {
    document.getElementById("postreModal").classList.remove("active");
    confirmarPedidoFinal();
});

// Busca, entre los pedidos que YO (este mismo celular/sesión) ya hice hoy,
// uno para esta misma mesa que cocina todavía no haya empezado a preparar.
// Por ahora la fusión automática solo aplica al propio pedido del comensal;
// pedidos de otras personas en la misma mesa se facturan juntos gracias a
// la sesión de mesa, pero no se combinan en el mismo documento (ver caja).
// IMPORTANTE: solo cuenta como "mío" si pertenece a la sesión de mesa
// ACTUALMENTE activa — si la mesa ya se cerró (se pagó) y se abrió una
// sesión nueva, este pedido viejo ya no cuenta (llegó un comensal nuevo).
async function buscarMiPedidoPendienteEnEstaMesa() {
    if (!mesaActual || paraLlevarActual || !sesionMesaId) return null;
    const ids = JSON.parse(sessionStorage.getItem("menuAR_misPedidosIds") || "[]");
    for (let i = ids.length - 1; i >= 0; i--) {
        const p = await obtenerPedido(ids[i]);
        if (p && p.estado === "pendiente" && !p.paraLlevar
            && Number(p.mesa) === Number(mesaActual)
            && p.sessionId === sesionMesaId) {
            return p;
        }
    }
    return null;
}

// Candado: si el cliente toca varias veces (o el celular se congela con mala
// señal), el pedido se envía UNA sola vez.
let enviandoPedido = false;
async function confirmarPedidoFinal() {
    if (bloquearSiSoloLectura()) return;

    if (enviandoPedido || cart.length === 0) return;

    enviandoPedido = true;

    try {
        await confirmarPedidoFinalInterno();
    } finally {
        enviandoPedido = false;
    }
}

async function confirmarPedidoFinalInterno() {
    if (cart.length === 0) return;
    const itemsParaGuardar = cart.map(sanitizarItem);

    // Nos aseguramos de tener la sesión de mesa correcta y VIGENTE justo antes
    // de guardar. Esto es clave para que un pedido hecho después de que ya te
    // entregaron el anterior (o después de reabrir la página) siga cayendo en
    // la MISMA cuenta en caja — siempre que la mesa siga abierta. Si la mesa ya
    // se cerró (se pagó) mientras tanto, esto abre una cuenta nueva, porque
    // eso significa que ya llegó un comensal distinto a esa mesa.
    if (mesaActual && !paraLlevarActual) {
        await unirseASesionDeMesa(mesaActual);
    }

    // Si ya tengo un pedido "pendiente" en esta misma mesa/sesión, sumamos los
    // nuevos platos a ese mismo pedido en vez de crear una tarjeta nueva en
    // cocina. Si mi pedido anterior ya se entregó (o está en preparación),
    // esto no aplica — se crea un pedido nuevo, pero caja lo agrupará en la
    // MISMA cuenta gracias al sessionId compartido.
    const pedidoAbierto = await buscarMiPedidoPendienteEnEstaMesa();
    let fusionado = false;

    if (pedidoAbierto) {
        const itemsCombinados  = [...(pedidoAbierto.items || []), ...itemsParaGuardar];
        const totalCombinadoNum = itemsCombinados.reduce((s, i) => s + i.priceNum * i.qty, 0);
        fusionado = await actualizarPedidoCliente(pedidoAbierto.id, {
            items:      itemsCombinados,
            total:      formatPrice(totalCombinadoNum),
            editado_at: new Date().toISOString()
        });
    }

    if (!fusionado) {
        await guardarPedido(itemsParaGuardar, formatPrice(recalcTotal()), mesaActual, paraLlevarActual);
    }

    if (mesaActual && !paraLlevarActual) {
        mostrarGenericToast(
            fusionado ? "Se sumó a tu cuenta de la mesa" : "Se envió como parte de tu cuenta de la mesa",
            fusionado ? "fa-circle-check" : "fa-utensils"
        );
    }

    document.getElementById("successItems").innerHTML = cart.map(item => `
        <div class="success-item animate__animated animate__fadeInUp">
            <span>${item.name}${item.qty > 1 ? " x" + item.qty : ""}</span>
            <span>${formatPrice(item.priceNum * item.qty)}</span>
        </div>
    `).join("");

    document.getElementById("successModal").classList.add("active");
    cart = [];
    paraLlevarActual = false;
    paraLlevarCheckbox.checked = false;
    document.getElementById("llevarToggleRow").classList.remove("active");
    updateFab();
}

// ============ MODAL ÉXITO ============
const successModal = document.getElementById("successModal");
document.getElementById("successCloseBtn").addEventListener("click", () => {
    successModal.classList.remove("active");
    switchView("view-menu");
    renderMisPedidos();
});
successModal.addEventListener("click", e => { if (e.target === successModal) successModal.classList.remove("active"); });

// ============ HOTSPOTS ============
/* document.querySelectorAll(".hotspot-point").forEach(point => {
    point.addEventListener("click", () => {
        const target   = document.getElementById(point.dataset.info);
        const isActive = target.classList.contains("active");
        document.querySelectorAll(".hotspot-card").forEach(c => c.classList.remove("active"));
        if (!isActive) target.classList.add("active");
    });
});

document.querySelectorAll(".open-hotspot-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        switchView("view-hotspot");
        playHotspotAnimation();
    });
}); */

// ============ NAVEGACIÓN ============
navButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        switchView(btn.dataset.view);
        // if (btn.dataset.view === "view-hotspot") playHotspotAnimation(); // desactivado;
    });
});


// ============ LLAMAR AL MESERO ============
const waiterFab           = document.getElementById("waiterFab");
const waiterModal         = document.getElementById("waiterModal");
const waiterConfirmModal  = document.getElementById("waiterConfirmModal");

waiterFab.addEventListener("click", () => {
    if (bloquearSiSoloLectura()) return;

    ocultarLabelMesero();

    if (!mesaActual) {
        alert("Por favor selecciona tu mesa primero para llamar al mesero.");
        return;
    }

    waiterModal.classList.add("active");
});

document.getElementById("closeWaiterBtn").addEventListener("click", () => {
    waiterModal.classList.remove("active");
});
waiterModal.addEventListener("click", e => {
    if (e.target === waiterModal) waiterModal.classList.remove("active");
});

document.querySelectorAll(".waiter-reason-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
        const reason = btn.dataset.reason;
        await enviarLlamadaMesero(reason);
        waiterModal.classList.remove("active");

        document.getElementById("waiterConfirmMesa").textContent = `Mesa ${mesaActual}`;
        document.getElementById("waiterConfirmReason").textContent = `Motivo: "${reason}"`;
        waiterConfirmModal.classList.add("active");
    });
});

document.getElementById("waiterConfirmClose").addEventListener("click", () => {
    waiterConfirmModal.classList.remove("active");
});

async function enviarLlamadaMesero(reason) {
    const llamada = {
        mesa:       mesaActual,
        motivo:     reason,
        estado:     "pendiente",   // pendiente → atendido
        created_at: new Date().toISOString()
    };

    if (USE_FIREBASE) {
        try {
            await initFirebase();
            const { addDoc, collection } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
            await addDoc(collection(db, "llamadas"), llamada);
            console.log("Llamada al mesero enviada a Firebase ✓");
            return;
        } catch (err) {
            console.warn("Firebase falló:", err);
        }
    }
    // Fallback local
    const existentes = JSON.parse(localStorage.getItem("menuAR_llamadas") || "[]");
    existentes.push({ id: "llamada_" + Date.now(), ...llamada });
    localStorage.setItem("menuAR_llamadas", JSON.stringify(existentes));
}

// ============ PLATO MÁS PEDIDO DEL DÍA ============
async function cargarPlatoDelDia() {
    let todosPedidos = [];
    if (USE_FIREBASE) {
        try {
            await initFirebase();
            const { collection, getDocs, query, where, limit } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
            const inicioHoy = new Date(); inicioHoy.setHours(0, 0, 0, 0);
            const snap = await getDocs(query(
                collection(db, "pedidos"),
                where("created_at", ">=", inicioHoy.toISOString()),
                limit(300)
            ));
            todosPedidos = snap.docs.map(d => d.data());
        } catch(e) {
            todosPedidos = JSON.parse(localStorage.getItem("menuAR_pedidos") || "[]");
        }
    } else {
        todosPedidos = JSON.parse(localStorage.getItem("menuAR_pedidos") || "[]");
    }

    if (todosPedidos.length === 0) return;

     // Contar por nombre base (sin lo que va después de " · ") y sin adiciones sueltas
    const conteo = {};
    todosPedidos.forEach(p => {
        (p.items || []).forEach(i => {
            if (i.categoria === "adiciones") return;
            const base = (i.name || "").split(" · ")[0].trim();
            if (!base) return;
            const c = conteo[base] = conteo[base] || { count: 0 };
            c.count    += (i.qty || 1);
            c.poster    = i.poster    || c.poster;
            c.price     = i.price     || c.price;
            c.priceNum  = i.priceNum  || c.priceNum;
            c.categoria = i.categoria || c.categoria;
        });
    });

    const entries = Object.entries(conteo).sort((a, b) => b[1].count - a[1].count);
    if (entries.length === 0) return;

    const [nombre, datos] = entries[0];
    const count = datos.count;

    // La tarjeta del menú es la fuente más confiable de foto, precio y categoría
    const card = [...document.querySelectorAll("#menuGrid .menu-card")]
        .find(c => c.dataset.name === nombre);
    const poster    = (card && card.dataset.poster) || datos.poster || "";
    const price     = (card && card.dataset.price)  || datos.price  || "";
    const priceNum  = card ? parseInt(card.dataset.price.replace(/\D/g, "")) : (datos.priceNum || 0);
    const categoria = (card && card.dataset.categoria) || datos.categoria || "";

    const banner = document.getElementById("platoDiaBanner");
    document.getElementById("platoDiaNombre").textContent = nombre;
    document.getElementById("platoDiaVeces").textContent = count === 1 ? "1 pedido hoy" : `${count} pedidos hoy`;

    // Los pedidos viejos guardaron la foto como .jpg/.png → ahora son .webp
    const posterWebp = (poster || "").replace(/\.(png|jpe?g|gif)$/i, ".webp");
    const img = document.getElementById("platoDiaImg");
    img.onerror = () => { img.onerror = null; img.src = IMG_PLACEHOLDER; };
    img.src = posterWebp || IMG_PLACEHOLDER;
    banner.style.display = "flex";

    const btn = document.getElementById("platoDiaLoQuieroBtn");
    btn.onclick = () => {
        addToCart({ name: nombre, price, priceNum, poster, categoria }, 1);
        updateFab();
        showToast({ name: nombre, poster }, 1);
        openCartModal();
    };
}

// ============ ANIMACIÓN ETIQUETA MESERO ============
function mostrarLabelMesero() {
    const delay     = sessionStorage.getItem("menuAR_bienvenida_vista") ? 1500 : 3200;
    const visibleMs = 5000;   // cuánto tiempo se ve la etiqueta (ms)
    const cadaMs    = 120000;  // cada cuánto vuelve a aparecer — 2 minutos

    function mostrarUnaVez() {
        const label = document.getElementById("waiterFabLabel");
        if (!label) return;
        label.classList.add("visible");

        const fab = document.getElementById("waiterFab");
        if (fab) {
            setTimeout(() => fab.classList.add("pulse-hint"),    200);
            setTimeout(() => fab.classList.remove("pulse-hint"), 900);
            setTimeout(() => fab.classList.add("pulse-hint"),    1200);
            setTimeout(() => fab.classList.remove("pulse-hint"), 1900);
        }

        setTimeout(() => ocultarLabelMesero(), visibleMs);
    }

    // Primera aparición
    setTimeout(mostrarUnaVez, delay);

    // Repetir cada X segundos
    setInterval(mostrarUnaVez, delay + cadaMs);
}

function ocultarLabelMesero() {
    const label = document.getElementById("waiterFabLabel");
    if (label) label.classList.remove("visible");
}

// Ocultar también al hacer scroll (el usuario ya está explorando)
window.addEventListener("scroll", () => {
    ocultarLabelMesero();
}, { once: true, passive: true });

// ============ INIT ============
document.addEventListener("DOMContentLoaded", () => {
    detectarMesa();

    if (!esSoloLectura) {
        initBienvenida();
        mostrarLabelMesero();
    }

    renderMisPedidos();
    initFiltrosMenu();
});

// ============ FILTRO DE CATEGORÍAS DEL MENÚ ============
// Mapea cada grupo con su lista de categorías reales (reutiliza los arrays ya definidos arriba)
const GRUPO_CATEGORIAS = {
    comida:   CATEGORIAS_COMIDA,
    postres:  CATEGORIAS_POSTRE,
    bebidas:  CATEGORIAS_BEBIDA
};

function initFiltrosMenu() {
    const groupBtns = document.querySelectorAll(".filter-group-btn");
    const chips      = document.querySelectorAll(".filter-chip");
    const cards       = document.querySelectorAll("#menuGrid .menu-card");
    const emptyState  = document.getElementById("filterEmpty");
    const menuGrid    = document.getElementById("menuGrid");

    let grupoActivo = "todos"; // comida | postres | bebidas | todos

    function aplicarFiltro(categoria) {
        let visibles = 0;
        cards.forEach(card => {
            const cat = card.dataset.categoria;
            let coincide;
            if (categoria === "todos") {
                // "Todos" ahora respeta el grupo en el que estás parado
                coincide = grupoActivo === "todos" || (GRUPO_CATEGORIAS[grupoActivo] || []).includes(cat);
            } else {
                coincide = cat === categoria;
            }
            card.classList.toggle("filter-hidden", !coincide);
            if (coincide) visibles++;
        });

        // Los separadores de categoría solo se ven en el "Todos" general (sin grupo)
        const mostrarSeparadores = categoria === "todos" && grupoActivo === "todos";
        document.querySelectorAll(".menu-section-divider").forEach(div => {
            div.classList.toggle("filter-hidden", !mostrarSeparadores);
        });

        menuGrid.style.display   = visibles === 0 ? "none" : "grid";
        emptyState.style.display = visibles === 0 ? "block" : "none";
    }

    function mostrarChipsDelGrupo(grupo) {
        chips.forEach(chip => {
            const esTodos = chip.dataset.categoria === "todos";
            const pertenece = esTodos || grupo === "todos" || chip.dataset.group === grupo;
            chip.classList.toggle("filter-chip-hidden", !pertenece);
        });
    }

    function activarChip(categoria) {
        chips.forEach(c => c.classList.toggle("active", c.dataset.categoria === categoria));
    }

    groupBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            groupBtns.forEach(b => b.classList.toggle("active", b === btn));
            grupoActivo = btn.dataset.group;
            mostrarChipsDelGrupo(grupoActivo);
            activarChip("todos");
            aplicarFiltro("todos");
            document.getElementById("filterChipsScroll").scrollTo({ left: 0, behavior: "smooth" });
        });
    });

    chips.forEach(chip => {
        chip.addEventListener("click", () => {
            activarChip(chip.dataset.categoria);
            aplicarFiltro(chip.dataset.categoria);
        });
    });
}
initFiltrosMenu();

// ============ SEPARADORES DE CATEGORÍA (solo visibles en "Todos") ============
const CATEGORIA_INFO = {
    "entradas": { label: "Entradas",     icon: "fa-utensils" },
    "platos-fuertes": { label: "Platos fuertes",     icon: "fa-drumstick-bite" },
    "infantil":       { label: "Menú Infantil",      icon: "fa-child" },
    "pastas":         { label: "Pastas",             icon: "fa-bowl-food" },
    "parrilla":       { label: "Parrilla",           icon: "fa-fire" },
    "de-autor":       { label: "De autor",           icon: "fa-star" },
    "tablas":         { label: "Tablas",             icon: "fa-cheese" },
    "hamburguesas":   { label: "Hamburguesas",       icon: "fa-burger" },
    "ensaladas":      { label: "Ensaladas",          icon: "fa-leaf" },
    "postres":        { label: "Postres",            icon: "fa-cake-candles" },
    "gelatos":        { label: "Gelatos",            icon: "fa-ice-cream" },
    "copas-helado":   { label: "Copas de helado",    icon: "fa-martini-glass" },
    "crepes":         { label: "Crepes dulces",      icon: "fa-cookie" },
    "mini-wafles":    { label: "Mini waffles",       icon: "fa-border-all" },
    "bebidas":        { label: "Bebidas",            icon: "fa-glass-water" },
    "sodas":          { label: "Sodas",              icon: "fa-bottle-water" }, 
    "bebidas-calientes": { label: "Bebidas calientes", icon: "fa-mug-hot" },
    "cocteles":       { label: "Cócteles",           icon: "fa-martini-glass-citrus" },
    "sangrias":       { label: "Sangrías",           icon: "fa-wine-glass" },
    "cervezas":       { label: "Cervezas",           icon: "fa-beer-mug-empty" },
    "licores":        { label: "Licores nacionales", icon: "fa-whiskey-glass" }
};

function insertarSeparadoresCategoria() {
    const menuGrid = document.getElementById("menuGrid");
    const cards = Array.from(menuGrid.querySelectorAll(".menu-card"));
    let catAnterior = null;

    cards.forEach(card => {
        const cat = card.dataset.categoria;
        if (cat && cat !== catAnterior) {
            const info = CATEGORIA_INFO[cat] || { label: cat, icon: "fa-circle" };
            const divider = document.createElement("div");
            divider.className = "menu-section-divider";
            divider.dataset.categoria = cat;
            divider.innerHTML = `
                <span class="menu-section-divider-icon"><i class="fa-solid ${info.icon}"></i></span>
                <span class="menu-section-divider-title">${info.label}</span>
                <span class="menu-section-divider-line"></span>
            `;
            menuGrid.insertBefore(divider, card);
            catAnterior = cat;
        }
    });
}
insertarSeparadoresCategoria();

// ============ BANNER PROMO 2x1 — solo lunes y miércoles ============
function initPromoBanner() {
    const diaSemana = new Date().getDay(); // 0=domingo … 1=lunes … 2=martes
    const esDiaPromo = diaSemana === 1 || diaSemana === 2;
    
    if (!esDiaPromo || sessionStorage.getItem("menuAR_promo_cerrado") === "1") {
        // Si no es día de promo o ya se cerró, nos aseguramos de que el nav esté arriba
        document.documentElement.style.setProperty('--banner-height', '0px');
        return;
    }

    // Mostramos el banner y empujamos el nav sticky 34px hacia abajo
    document.getElementById("promoBanner").style.display = "flex";
    document.documentElement.style.setProperty('--banner-height', '34px');
}

document.getElementById("promoCloseBtn").addEventListener("click", () => {
    document.getElementById("promoBanner").style.display = "none";
    sessionStorage.setItem("menuAR_promo_cerrado", "1");
    
    // Al cerrar el banner con la X, regresamos de inmediato el nav a la parte superior
    document.documentElement.style.setProperty('--banner-height', '0px');
});

initPromoBanner();
// Se pide un poco después para no competir con la carga inicial del menú
setTimeout(cargarPlatoDelDia, equipoLimitado ? 6000 : 2500);

// ── AR solo donde realmente funciona ──────────────────────
// Android usa el .glb directamente (Scene Viewer), no necesita .usdz.
// iPhone/iPad sí necesitan .usdz: sin él, no mostramos la invitación a AR.
const esIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
              (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

document.querySelectorAll(".open-3d").forEach(card => {
    card.addEventListener("click", () => {
        const arInvite = document.querySelector(".ar-invite");
        if (!arInvite) return;
               const sinAR = card.classList.contains("coming-soon")
                   || DESACTIVAR_3D
                   || !card.dataset.model
                   || (esIOS && !card.dataset.iosModel);
        arInvite.classList.toggle("hidden-coming-soon", sinAR);
    });
});

// ── MINIATURAS 360° GIRANDO (solo las visibles, con tope) ──
const MAX_MINIATURAS_ACTIVAS = equipoLimitado ? 4 : 10;
const miniActivas = [];

function activarMiniatura(card) {
    const wrap = card.querySelector(".model-menu-wrapper");
    const src = card.dataset.model;
    if (!wrap || !src || wrap.querySelector("model-viewer")) return;

    const mv = document.createElement("model-viewer");
    mv.setAttribute("src", src);
    if (card.dataset.poster) mv.setAttribute("poster", card.dataset.poster);
    mv.setAttribute("auto-rotate", "");
    mv.setAttribute("auto-rotate-delay", "0");
    mv.setAttribute("rotation-per-second", "35deg");
    mv.setAttribute("interaction-prompt", "none");
    mv.setAttribute("disable-zoom", "");
    mv.setAttribute("reveal", "auto");
    mv.setAttribute("loading", "lazy");
    wrap.appendChild(mv);
    card.classList.add("mini-lista");

    miniActivas.push(card);
    if (miniActivas.length > MAX_MINIATURAS_ACTIVAS) desactivarMiniatura(miniActivas[0]);
}

function desactivarMiniatura(card) {
    card.querySelector(".model-menu-wrapper model-viewer")?.remove();
    card.classList.remove("mini-lista");
    const i = miniActivas.indexOf(card);
    if (i > -1) miniActivas.splice(i, 1);
}

function initMiniaturas360() {
    if (DESACTIVAR_3D || !MINIATURAS_GIRATORIAS) return;
    cargarModelViewer();
    const io = new IntersectionObserver(entries => {
        entries.forEach(e => e.isIntersecting ? activarMiniatura(e.target) : desactivarMiniatura(e.target));
    }, { rootMargin: "100px", threshold: 0.35 });
    document.querySelectorAll("#menuGrid .menu-card[data-model]").forEach(c => io.observe(c));
}
window.addEventListener("load", () => setTimeout(initMiniaturas360, equipoLimitado ? 1500 : 500));

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw-cache.js").catch(() => {}));
}