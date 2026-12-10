// ====================================================================
// MESERO INDEPENDIENTE — libreta de notas + registro de entregas
// No toca pedidos / llamadas / mesas. Se carga DESPUÉS de mesero-carta.js
// ====================================================================
(function () {
    const FB = "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
    let notas = [];            // todas las notas de este mesero
    let verCerradas = false;

    const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
    const money = n => "$" + Number(n || 0).toLocaleString("es-CO");
    const KEY = () => "mesero_notas_" + (nombreMesero || "anon");

    function cargar() {
        try { notas = JSON.parse(localStorage.getItem(KEY()) || "[]"); } catch (e) { notas = []; }
    }
    function guardar() {
        try { localStorage.setItem(KEY(), JSON.stringify(notas)); } catch (e) {}
    }
    // Respaldo opcional en Firestore (si falla no pasa nada, queda en el celular)
    async function respaldar(n) {
        try {
            if (typeof USE_FIREBASE === "undefined" || !USE_FIREBASE) return;
            await initFirebase();
            const { doc, setDoc } = await import(FB);
            await setDoc(doc(db, "notas_mesero", n.id), n);
        } catch (e) { /* silencioso */ }
    }
        async function recuperarDeNube() {
        try {
            if (typeof USE_FIREBASE === "undefined" || !USE_FIREBASE) { mostrarToast("Sin conexión a la nube", "fa-cloud"); return; }
            await initFirebase();
            const { collection, query, where, getDocs } = await import(FB);
            const snap = await getDocs(query(collection(db, "notas_mesero"), where("mesero", "==", nombreMesero)));
            let nuevas = 0;
            snap.forEach(d => {
                const n = d.data();
                const local = notas.find(x => x.id === n.id);
                if (!local) { notas.push(n); nuevas++; }
                else if ((n.actualizado_at || "") > (local.actualizado_at || "")) { Object.assign(local, n); nuevas++; }
            });
            notas.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            guardar(); renderTodo();
            mostrarToast(nuevas ? `Recuperadas ${nuevas} nota(s)` : "No había nada nuevo en la nube", "fa-cloud-arrow-down");
        } catch (e) {
            console.warn("No se pudo recuperar:", e);
            mostrarToast("No se pudo leer la nube (revisa las reglas de Firestore)", "fa-triangle-exclamation");
        }
    }
    window.notaRecuperar = recuperarDeNube;

        function tocar(n) {
        n.actualizado_at = new Date().toISOString();
        guardar();
        respaldar(n);
    }

    // ── 1. Apagar todo lo que dependía de cocina / bar / llamadas ─

    window.startListeners = async function () {
        cargar();
        renderTodo();
        if (!notas.length) recuperarDeNube();   // celular nuevo o datos borrados: trae lo guardado
    };
    function ocultarTabsViejas() {
        const bRes = document.querySelector('.m-tab[data-tab="tab-resumen"]');
        if (bRes) bRes.style.display = "none";

        const bLl = document.querySelector('.m-tab[data-tab="tab-llamadas"]');
        if (bLl) bLl.style.display = "none";

        // "Para entregar" se queda, pero ahora es "Pendientes" (conserva el badge)
        const bEn = document.querySelector('.m-tab[data-tab="tab-entregar"]');
        if (bEn) {
            const badge = bEn.querySelector(".m-tab-badge");
            bEn.innerHTML = '<i class="fa-solid fa-utensils"></i> Pendientes ';
            if (badge) bEn.appendChild(badge);
        }
        const tabMis = document.querySelector('.m-tab[data-tab="tab-pedidos"]');
        if (tabMis) tabMis.innerHTML = '<i class="fa-solid fa-book"></i> Mi libreta';
        const tabMesas = document.querySelector('.m-tab[data-tab="tab-mesas"]');
        if (tabMesas) tabMesas.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i> Ver mesa';
    }
    // ── 2. Guardar nota (reemplaza el botón "Confirmar pedido") ──
    const viejo = document.getElementById("meseroConfirmBtn");
    if (viejo) {
        const btn = viejo.cloneNode(true);       // clon = sin los listeners viejos
        viejo.replaceWith(btn);
        btn.addEventListener("click", () => {
            const esLlevar = tipoPedidoActual === "llevar";
            if (!esLlevar && !mesaSeleccionada) { mostrarToast("Selecciona una mesa primero", "fa-triangle-exclamation"); return; }
            const cliente = esLlevar ? (document.getElementById("meseroClienteInput")?.value || "").trim() : "";
            if (esLlevar && !cliente) { mostrarToast("Escribe el nombre del cliente", "fa-user"); return; }
            const notaGeneral = (document.getElementById("meseroNotaGeneral")?.value || "").trim();

            const items = MENU_ITEMS.filter(i => (carrito[i.id] || 0) > 0).map(i => ({
                name: i.name, price: i.price, priceNum: i.priceNum || 0,
                qty: carrito[i.id], entregados: 0,
                nota: [i.nota, notaGeneral].filter(Boolean).join(" · ")
            }));
            if (!items.length) { mostrarToast("Agrega al menos un plato", "fa-triangle-exclamation"); return; }

            const n = {
                id: "n_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
                mesero: nombreMesero,
                mesa: esLlevar ? 0 : mesaSeleccionada,
                paraLlevar: esLlevar,
                cliente: cliente || null,
                notaGeneral: notaGeneral || null,
                items, cerrada: false,
                created_at: new Date().toISOString()
            };
            notas.unshift(n);
            tocar(n);

            const total = items.reduce((s, i) => s + i.priceNum * i.qty, 0);
            const detail = document.getElementById("mSuccessDetail");
            if (detail) detail.innerHTML =
                `<strong>${esLlevar ? "Para llevar · " + esc(cliente) : "Mesa " + mesaSeleccionada} — anotado</strong>` +
                items.map(i => `<span>• ${esc(i.name)} x${i.qty} — ${esc(i.price)}</span>`).join("") +
                `<strong>Total: ${money(total)}</strong>`;
            document.getElementById("mSuccessModal")?.classList.add("active");

            // limpiar formulario (igual que antes)
            carrito = {}; mesaSeleccionada = null; setTipoPedido("mesa");
            const ms = document.getElementById("mesaSelect"); if (ms) ms.value = "";
            const bd = document.getElementById("mesaSelectedBadge"); if (bd) bd.style.display = "none";
            const ne = document.getElementById("meseroNotaGeneral"); if (ne) ne.value = "";
            const ce = document.getElementById("meseroClienteInput"); if (ce) ce.value = "";
            document.querySelectorAll(".m-qty-num").forEach(el => el.textContent = "0");
            document.querySelectorAll(".m-menu-item").forEach(el => el.classList.remove("selected"));
            actualizarCarritoMesero();
            renderTodo();
        });
    }

    // ── 3. Agrupar notas por mesa / cliente ──
    function grupos(cerradas) {
        const map = new Map();
        notas.filter(n => !!n.cerrada === cerradas).forEach(n => {
            const k = n.paraLlevar ? "L_" + (n.cliente || "").toLowerCase() : "M_" + n.mesa;
            if (!map.has(k)) map.set(k, { key: k, mesa: n.mesa, paraLlevar: n.paraLlevar, cliente: n.cliente, notas: [] });
            map.get(k).notas.push(n);
        });
        return [...map.values()].sort((a, b) => a.paraLlevar - b.paraLlevar || a.mesa - b.mesa);
    }

    function cardGrupo(g) {
        let pedidas = 0, entregadas = 0, total = 0;
        g.notas.forEach(n => n.items.forEach(i => { pedidas += i.qty; entregadas += i.entregados || 0; total += i.priceNum * i.qty; }));
        const completo = pedidas > 0 && pedidas === entregadas;
        const titulo = g.paraLlevar ? `<i class="fa-solid fa-box"></i> Para llevar · ${esc(g.cliente)}` : `Mesa ${g.mesa}`;
        const rondas = g.notas.slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at)).map(n => {
            const hora = new Date(n.created_at).toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
            const filas = n.items.map((i, idx) => {
                const ok = (i.entregados || 0) >= i.qty;
                return `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(255,255,255,.07)">
                    <div style="flex:1;${ok ? "opacity:.55;text-decoration:line-through" : ""}">
                        ${esc(i.name)} <b>x${i.qty}</b>
                        ${i.nota ? `<div style="font-size:.75rem;opacity:.7">📝 ${esc(i.nota)}</div>` : ""}
                    </div>
                    <button class="m-qty-btn" onclick="notaEntrega('${n.id}',${idx},-1)">−</button>
                    <span style="min-width:34px;text-align:center;font-size:.85rem">${i.entregados || 0}/${i.qty}</span>
                    <button class="m-qty-btn" onclick="notaEntrega('${n.id}',${idx},1)">✓</button>
                    <button class="m-qty-btn" title="Cambiar cantidad" onclick="notaCantidad('${n.id}',${idx})"><i class="fa-solid fa-pen"></i></button>
                    <button class="m-resumen-remove-btn" onclick="notaQuitarItem('${n.id}',${idx})"><i class="fa-solid fa-trash"></i></button>
                </div>`;
            }).join("");
            return `<div style="margin-top:8px"><small style="opacity:.6">Ronda ${hora}${n.notaGeneral ? " · " + esc(n.notaGeneral) : ""}</small>${filas}</div>`;
        }).join("");
        const clave = esc(g.key);
        const acciones = g.notas[0].cerrada
            ? `<button class="m-btn-secondary" onclick="notaReabrir('${clave}')"><i class="fa-solid fa-rotate-left"></i> Reabrir</button>`
            : `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
                 <button class="m-btn-secondary" onclick="notaEntregarTodo('${clave}')"><i class="fa-solid fa-check-double"></i> Entregar todo</button>
                 <button class="m-btn-secondary" onclick="notaCopiar('${clave}')"><i class="fa-solid fa-copy"></i> Copiar resumen</button>
                 <button class="m-btn-secondary" onclick="notaCerrar('${clave}')"><i class="fa-solid fa-box-archive"></i> Cerrar mesa</button>
               </div>`;
        return `<div class="m-order-card">
            <div class="m-order-card-header">
                <span class="m-order-mesa">${titulo}</span>
                <span class="estado-chip ${completo ? "chip-listo" : "chip-pendiente"}">${entregadas}/${pedidas} entregados</span>
            </div>
            ${rondas}
            <div class="m-order-total">${money(total)}</div>
            ${acciones}
        </div>`;
    }

    // ── 4. Pintar ──
    window.renderMisOrdenes = function () { renderTodo(); };
    function renderTodo() {
        const cont = document.getElementById("misOrdenesList");
        if (cont) {
            const activos = grupos(false);
            let html = activos.length
                ? activos.map(cardGrupo).join("")
                : `<div class="m-empty"><div class="m-empty-icon"><i class="fa-solid fa-book"></i></div><p>No tienes mesas abiertas. Toma una orden en "Tomar Orden".</p></div>`;
            const cerr = grupos(true);
            if (cerr.length) {
                html += `<button class="m-btn-secondary" style="margin-top:12px" onclick="notaToggleCerradas()">${verCerradas ? "Ocultar" : "Ver"} cerradas (${cerr.length})</button>`;
                if (verCerradas) html += cerr.map(cardGrupo).join("");
            }
            html += `<button class="m-btn-secondary" style="margin-top:12px" onclick="notaRecuperar()"><i class="fa-solid fa-cloud-arrow-down"></i> Recuperar mi libreta de la nube</button>`;
            cont.innerHTML = html;
        }
        const sel = document.getElementById("consultaMesaSelect");
        if (sel) renderConsulta(sel.value);
        renderPendientes();
    }
    function renderConsulta(v) {
        const cont = document.getElementById("consultaMesaResultado");
        if (!cont) return;
        const g = grupos(false).find(x => !x.paraLlevar && String(x.mesa) === String(v));
        cont.innerHTML = !v
            ? `<div class="m-empty"><p>Elige una mesa para ver lo que has anotado</p></div>`
            : g ? cardGrupo(g)
                : `<div class="m-empty"><div class="m-empty-icon"><i class="fa-solid fa-chair"></i></div><p>No tienes notas abiertas en esta mesa</p></div>`;
    }
    document.getElementById("consultaMesaSelect")?.addEventListener("change", e => renderConsulta(e.target.value));

    // ── 5. Acciones (globales porque se llaman desde onclick) ──
    const buscar = id => notas.find(n => n.id === id);
    const deGrupo = key => notas.filter(n => (n.paraLlevar ? "L_" + (n.cliente || "").toLowerCase() : "M_" + n.mesa) === key);

    window.notaEntrega = (id, idx, d) => {
        const n = buscar(id); if (!n) return;
        const i = n.items[idx];
        i.entregados = Math.max(0, Math.min(i.qty, (i.entregados || 0) + d));
        tocar(n); renderTodo();
    };
    window.notaCantidad = (id, idx) => {
        const n = buscar(id); if (!n) return;
        const i = n.items[idx];
        const r = prompt(`Cantidad de "${i.name}":`, i.qty);
        if (r === null) return;
        const q = parseInt(r, 10);
        if (isNaN(q) || q < 1) { mostrarToast("Escribe un número mayor a 0 (para quitarlo usa la papelera)", "fa-triangle-exclamation"); return; }
        i.qty = q;
        i.entregados = Math.min(i.entregados || 0, q);
        tocar(n); renderTodo();
    };
    window.notaQuitarItem = (id, idx) => {
        const n = buscar(id); if (!n) return;
        if (!confirm("¿Quitar este plato de la nota?")) return;
        n.items.splice(idx, 1);
        if (!n.items.length) notas = notas.filter(x => x.id !== id);
        tocar(n); guardar(); renderTodo();
    };
    window.notaEntregarTodo = key => {
        deGrupo(key).forEach(n => { n.items.forEach(i => i.entregados = i.qty); tocar(n); });
        renderTodo(); mostrarToast("Todo marcado como entregado", "fa-check-double");
    };
    window.notaCerrar = key => {
        const g = deGrupo(key);
        const pend = g.some(n => n.items.some(i => (i.entregados || 0) < i.qty));
        if (pend && !confirm("Hay platos sin entregar. ¿Cerrar la mesa igual?")) return;
        g.forEach(n => { n.cerrada = true; n.cerrada_at = new Date().toISOString(); tocar(n); });
        renderTodo(); mostrarToast("Mesa cerrada y archivada", "fa-box-archive");
    };
    window.notaReabrir = key => {
        deGrupo(key).forEach(n => { n.cerrada = false; tocar(n); });
        renderTodo();
    };
    window.notaToggleCerradas = () => { verCerradas = !verCerradas; renderTodo(); };
    window.notaCopiar = key => {
        const g = deGrupo(key); if (!g.length) return;
        const t = g[0].paraLlevar ? `PARA LLEVAR - ${g[0].cliente}` : `MESA ${g[0].mesa}`;
        let total = 0;
        const lineas = [];
        g.slice().reverse().forEach(n => n.items.forEach(i => {
            total += i.priceNum * i.qty;
            lineas.push(`${i.qty} x ${i.name}${i.nota ? " (" + i.nota + ")" : ""}`);
        }));
        const txt = `${t}\n${lineas.join("\n")}\nTotal: ${money(total)}`;
        (navigator.clipboard?.writeText(txt) || Promise.reject()).then(
            () => mostrarToast("Resumen copiado", "fa-copy"),
            () => prompt("Copia el resumen:", txt));
    };

    // ── 6. VENTANA DE PENDIENTES POR ENTREGAR ──
    function filasPendientes(g) {
        const rows = [];
        g.notas.slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at)).forEach(n =>
            n.items.forEach((i, idx) => {
                const faltan = i.qty - (i.entregados || 0);
                if (faltan > 0) rows.push({ n, i, idx, faltan });
            }));
        return rows;
    }

    function renderPendientes() {
        const cont = document.getElementById("entregarList");
        const badge = document.getElementById("badgeEntregar");
        let totalPlatos = 0;

        const html = grupos(false).map(g => {
            const rows = filasPendientes(g);
            if (!rows.length) return "";
            totalPlatos += rows.reduce((s, r) => s + r.faltan, 0);
            const titulo = g.paraLlevar ? `<i class="fa-solid fa-box"></i> Para llevar · ${esc(g.cliente)}` : `Mesa ${g.mesa}`;
            const hace = Math.max(0, Math.round((Date.now() - new Date(rows[0].n.created_at)) / 60000));
            const filas = rows.map(r => `
                <div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid rgba(255,255,255,.07)">
                    <div style="flex:1">
                        ${esc(r.i.name)} <b>x${r.faltan}</b>${r.faltan !== r.i.qty ? ` <small style="opacity:.6">(de ${r.i.qty})</small>` : ""}
                        ${r.i.nota ? `<div style="font-size:.75rem;opacity:.7">📝 ${esc(r.i.nota)}</div>` : ""}
                    </div>
                    <button class="m-qty-btn" title="Entregué 1" onclick="notaEntrega('${r.n.id}',${r.idx},1)">+1</button>
                    <button class="m-qty-btn" title="Entregué todos" onclick="notaItemCompleto('${r.n.id}',${r.idx})"><i class="fa-solid fa-check"></i></button>
                </div>`).join("");
            return `<div class="m-order-card">
                <div class="m-order-card-header">
                    <span class="m-order-mesa">${titulo}</span>
                    <span class="estado-chip chip-pendiente">Anotado hace ${hace} min</span>
                </div>
                ${filas}
                <button class="m-btn-primary" style="margin-top:10px;width:100%" onclick="notaEntregarTodo('${esc(g.key)}')">
                    <i class="fa-solid fa-check-double"></i> Marcar todo entregado
                </button>
            </div>`;
        }).join("");

        if (cont) cont.innerHTML = html ||
            `<div class="m-empty"><div class="m-empty-icon"><i class="fa-solid fa-utensils"></i></div><p>No tienes platos pendientes por entregar 🎉</p></div>`;
        if (badge) {
            badge.textContent = totalPlatos;
            badge.style.display = totalPlatos > 0 ? "flex" : "none";
        }
    }

    window.notaItemCompleto = (id, idx) => {
        const n = buscar(id); if (!n) return;
        n.items[idx].entregados = n.items[idx].qty;
        tocar(n); renderTodo();
    };

    // Al cerrar "¡Pedido anotado!" se abre la ventana de pendientes
    const cerrarOk = document.getElementById("mSuccessClose");
    if (cerrarOk) {
        const c = cerrarOk.cloneNode(true);
        cerrarOk.replaceWith(c);
        c.addEventListener("click", () => {
            document.getElementById("mSuccessModal")?.classList.remove("active");
            switchTab("tab-pedidos");
        });
    }

    // ── 7. RECORDATORIO (reemplaza el aviso de "pedido listo" de cocina) ──
    const RECORDAR_CADA_MIN = 8;      // ← minutos sin entregar para avisar (0 = sin avisos)
    const ultimoAviso = {};
    setInterval(() => {
        if (!RECORDAR_CADA_MIN) return;
        const ahora = Date.now();
        const vencidas = notas.filter(n => {
            if (n.cerrada || !n.items.some(i => (i.entregados || 0) < i.qty)) return false;
            const ref = Math.max(new Date(n.created_at).getTime(), ultimoAviso[n.id] || 0);
            return ahora - ref >= RECORDAR_CADA_MIN * 60000;
        });
        if (!vencidas.length) return;
        vencidas.forEach(n => ultimoAviso[n.id] = ahora);
        const n = vencidas[0];
        const dest = n.paraLlevar ? "Para llevar · " + n.cliente : "Mesa " + n.mesa;
        mostrarToast(`⏰ ${dest} tiene platos sin entregar`, "fa-bell-concierge");
        try { beepLlamada(); } catch (e) {}
        try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {}
        renderPendientes();
    }, 30000);

    // El código viejo de cocina llama a estas funciones: ahora pintan los pendientes nuevos
    window.renderEntregar = renderPendientes;
    window.updateBadgeEntregar = renderPendientes;
    window.checkRecordatoriosEntrega = function () {};   // el recordatorio viejo ya no aplica

    ocultarTabsViejas();
    renderPendientes();
    if (typeof switchTab === "function") switchTab("tab-tomar");
})();