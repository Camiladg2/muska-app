/* ============================================================
   mesero-carta.js — Carta del mesero = carta del comensal
   ------------------------------------------------------------
   · Lee la carta DIRECTO de index.html (la misma que ve el comensal),
     así que cuando agregues o quites un plato en index.html, el mesero
     se actualiza solo. No hay que copiar nada a mano.
   · Misma lógica de elecciones que el comensal: término, ensalada, papas,
     vino, sabor de jugo/limonada, hielo, azúcar, coco, salsa, copas,
     helado de la sangría, adiciones y nota.
   · Filtros corregidos: "Todos" respeta el grupo (Comida / Postres / Bebidas).
   Va DESPUÉS de mesero.js:  <script src="mesero.js"></script>
                              <script src="mesero-carta.js"></script>
   ============================================================ */
(function () {
    "use strict";

    const CARTA_URL = "index.html";
    const CACHE_KEY = "menuAR_carta_html_v1";
    const RECIENTES_KEY = "menuAR_recientes_mesero";

    // ── Grupos y orden de categorías (igual que el comensal) ───────────
    const GRUPOS = {
        comida:  ["entradas", "platos-fuertes", "pastas", "parrilla", "de-autor", "tablas", "hamburguesas", "ensaladas", "infantil"],
        postres: ["postres", "gelatos", "copas-helado", "crepes", "mini-wafles", "adiciones"],
        bebidas: ["bebidas", "sodas", "bebidas-calientes", "cervezas", "cocteles", "sangrias", "licores"]
    };
    const ORDEN_CATS = [...GRUPOS.comida, ...GRUPOS.postres, ...GRUPOS.bebidas];

    // ── Opciones fijas (copiadas del comensal) ─────────────────────────
    const NOMBRE_PAPA = { casco: "Papa casco", cocida: "Papa cocida", francesa: "Papa francesa" };
    const SALSAS = ["De la casa", "Baileys", "Caramelo salado", "Ganache de chocolate", "Ninguna"];
    const NOMBRE_SALSA = {
        "De la casa": "Salsa de la casa", "Baileys": "Salsa Baileys",
        "Caramelo salado": "Salsa de caramelo salado",
        "Ganache de chocolate": "Salsa ganache de chocolate", "Ninguna": "Sin salsa"
    };
    const EXTRAS_DEF = {
        azucar: { titulo: "Azúcar", opciones: ["Con azúcar", "Sin azúcar"],             defecto: "Con azúcar" },
        coco:   { titulo: "Coco",   opciones: ["Con coco rallado", "Sin coco rallado"], defecto: "Con coco rallado" }
    };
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
        { id: "cafe",               label: "Café",                   price: 5000 },
        { id: "gelato-extra",       label: "Bola de gelato extra",   price: 5000 },
        { id: "gelato-premium",     label: "Bola de gelato premium", price: 7000 }
    ];
    const ADICIONES_SALSA = [
        { id: "salsa-ganache",  label: "Ganache de chocolate", price: 4000, bar: true },
        { id: "salsa-baileys",  label: "Baileys",              price: 4000, bar: true },
        { id: "salsa-caramelo", label: "Caramelo salado",      price: 4000, bar: true }
    ];
    const ADICIONES = [...ADICIONES_GELATO, ...ADICIONES_SALSA];
    const CATS_CON_ADICION = ["postres", "gelatos", "copas-helado", "crepes", "mini-wafles"];
    // Los 3 "extras rápidos" que el comensal ve dentro de su carrito
    const EXTRAS_RAPIDOS = [
        { nombre: "Gelato (adición)",           precio: 5000 },
        { nombre: "Gelato premium (adición)",   precio: 7000 },
        { nombre: "Salsa de la casa (adición)", precio: 4000 }
    ];
    const COPAS_MIN = 1, COPAS_MAX = 10, COPAS_DEFECTO = 6;

    // ── Utilidades ─────────────────────────────────────────────────────
    const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const fmt  = n => "$" + Number(n || 0).toLocaleString("es-CO");
    const esc  = s => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const grupoDe = cat => Object.keys(GRUPOS).find(g => GRUPOS[g].includes(cat)) || "comida";
    const labelCat = cat => (typeof CAT_LABELS !== "undefined" && CAT_LABELS[cat]
        ? CAT_LABELS[cat].replace(/<[^>]+>/g, "").trim() : cat);

    // ── Estado ─────────────────────────────────────────────────────────
    let CARTA = [];              // platos del comensal (uno por tarjeta)
    let estadoCarga = "cargando"; // cargando | ok | error
    let grupoActual = "todos";
    let hoja = null;             // plato que se está configurando
    let vCont = 0;               // contador de ítems "personalizados"

    // ══════════════════════════════════════════════════════════
    // 1) LEER LA CARTA DE index.html
    // ══════════════════════════════════════════════════════════
    function construirCarta(htmlTexto) {
        const doc = new DOMParser().parseFromString(htmlTexto, "text/html");
        const vistos = new Set();
        const lista = [];

        const parseJSON = (txt) => { try { return txt ? JSON.parse(txt) : null; } catch (e) { return null; } };

        doc.querySelectorAll(".menu-card[data-name]").forEach(card => {
            const d = card.dataset;
            const cat = d.categoria || "";
            const precio = parseInt((d.price || "").replace(/\D/g, "")) || 0;
            const llave = cat + "|" + d.name + "|" + precio;
            if (vistos.has(llave)) return;          // la misma tarjeta repetida en el HTML
            vistos.add(llave);

            const variantes = parseJSON(d.variantOptions);
            const imgEl = card.querySelector("img");
            lista.push({
                id:            "d" + lista.length,
                nombre:        d.name,
                cat,
                precio:        (variantes && variantes[0]) ? variantes[0].price : precio,
                variantes:     variantes && variantes.length ? variantes : null,
                etiqueta:      d.variantLabel || "",
                papas:         (d.papas || "").split(",").map(s => s.trim()).filter(Boolean),
                ensalada:      d.conEnsalada === "si",
                hielo:         d.hielo === "si",
                salsa:         d.salsa === "si",
                copas:         d.copas === "si",
                heladoSangria: d.heladoSangria === "si",
                saboresVar:    parseJSON(d.saboresVariante),
                extrasVar:     parseJSON(d.extrasVariante),
                saborTorta:    d.name === "Torta de Chocolate",
                conAdiciones:  CATS_CON_ADICION.includes(cat),
                proximamente:  card.classList.contains("coming-soon"),
                poster:        d.poster || (imgEl ? imgEl.getAttribute("src") : "") || "",
                historia:      d.story || ""
            });
        });

        // Extras rápidos (los mismos 3 que ve el comensal en su carrito)
        EXTRAS_RAPIDOS.forEach(e => lista.push({
            id: "d" + lista.length, nombre: e.nombre, cat: "adiciones", precio: e.precio,
            variantes: null, etiqueta: "", papas: [], ensalada: false, hielo: false, salsa: false,
            copas: false, heladoSangria: false, saboresVar: null, extrasVar: null, saborTorta: false,
            conAdiciones: false, proximamente: false, poster: "", historia: ""
        }));

        // Orden: por categoría (como el comensal) y, dentro, el orden de la carta
        lista.forEach((d, i) => d._i = i);
        lista.sort((a, b) => {
            const ia = ORDEN_CATS.indexOf(a.cat), ib = ORDEN_CATS.indexOf(b.cat);
            return ((ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib)) || (a._i - b._i);
        });
        CARTA = lista;

        // Lista plana (una fila por variante) — la usa "agregar plato" al editar un pedido
        MENU_ITEMS.length = 0;
        CARTA.forEach(d => {
            const agregar = (name, num) => {
                const it = { id: "m" + (MENU_ITEMS.length + 1), name, price: fmt(num), priceNum: num,
                             poster: d.poster, categoria: d.cat, dishId: d.id };
                MENU_ITEMS.push(it);
                if (!d.variantes) d.itemId = it.id;
            };
            if (d.variantes) d.variantes.forEach(v => agregar(`${d.nombre} (${v.label})`, v.price));
            else agregar(d.nombre, d.precio);
        });
    }

    async function cargarCarta() {
        estadoCarga = "cargando";
        window.renderMenuMesero();
        let texto = null;
        try {
            const r = await fetch(CARTA_URL, { cache: "no-cache" });
            if (!r.ok) throw new Error("HTTP " + r.status);
            texto = await r.text();
            try { localStorage.setItem(CACHE_KEY, texto); } catch (e) {}
        } catch (e) {
            console.warn("No se pudo leer la carta de index.html, uso la última copia guardada:", e);
            try { texto = localStorage.getItem(CACHE_KEY); } catch (e2) {}
        }
        if (!texto) { estadoCarga = "error"; window.renderMenuMesero(); return; }
        try {
            construirCarta(texto);
            estadoCarga = "ok";
        } catch (e) {
            console.error("Error armando la carta:", e);
            estadoCarga = "error";
        }
        window.renderMenuMesero();
    }
    window.recargarCartaMesero = cargarCarta;

    // ══════════════════════════════════════════════════════════
    // 2) LISTA DE PLATOS + FILTROS
    // ══════════════════════════════════════════════════════════
    function esSimple(d) {
        return !d.variantes && !d.papas.length && !d.ensalada && !d.hielo && !d.salsa &&
               !d.copas && !d.heladoSangria && !d.saborTorta;
    }

    function resumenOpciones(d) {
        const partes = [];
        if (d.variantes) {
            const t = (d.etiqueta || "Opciones")
                .replace(/^¿?\s*elige\s+(el|la|los|las)?\s*/i, "").replace(/\?$/, "").trim();
            partes.push(t.charAt(0).toUpperCase() + t.slice(1));
        }
        if (d.ensalada) partes.push("Ensalada");
        if (d.papas.length) partes.push("Papas");
        if (d.saboresVar) partes.push("Sabor");
        if (d.heladoSangria) partes.push("Helado");
        if (d.salsa) partes.push("Salsa");
        if (d.hielo) partes.push("Hielo");
        if (d.copas) partes.push("Copas");
        if (d.saborTorta) partes.push("Helado");
        if (d.conAdiciones) partes.push("Adiciones");
        return partes.join(" · ");
    }

    function precioTexto(d) {
        if (d.variantes) {
            const ps = d.variantes.map(v => v.price);
            const min = Math.min(...ps), max = Math.max(...ps);
            return min === max ? fmt(min) : "Desde " + fmt(min);
        }
        return fmt(d.precio);
    }

    function platosFiltrados() {
        const q = norm(meseroSearchTerm);
        const lista = CARTA.filter(d => {
            if (q) {
                const pajar = norm(d.nombre + " " + labelCat(d.cat) + " " + (d.variantes || []).map(v => v.label).join(" "));
                return q.split(/\s+/).every(p => pajar.includes(p));   // busca en TODA la carta
            }
            if (meseroCatActual !== "todos") return d.cat === meseroCatActual;
            return grupoActual === "todos" || GRUPOS[grupoActual].includes(d.cat);
        });
        return lista;
    }

    function leerRecientes() {
        try { return JSON.parse(localStorage.getItem(RECIENTES_KEY) || "[]"); } catch (e) { return []; }
    }
    function guardarReciente(d) {
        // Se guarda el NOMBRE (no el id) para que sobreviva a cambios de la carta
        const r = leerRecientes().filter(n => n !== d.nombre);
        r.unshift(d.nombre);
        try { localStorage.setItem(RECIENTES_KEY, JSON.stringify(r.slice(0, 8))); } catch (e) {}
    }

    function filaPlato(d) {
        const simple = esSimple(d);
        const qtyPlano = simple && d.itemId ? (carrito[d.itemId] || 0) : 0;
        const img = d.poster
            ? `<img class="m-menu-item-img" src="${esc(d.poster)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'">`
            : `<div class="m-menu-item-img m-dish-noimg"><i class="fa-solid fa-utensils"></i></div>`;
        const control = simple && d.itemId
            ? `<div class="m-qty-control">
                    <button class="m-qty-btn" onclick="cambiarCantidad('${d.itemId}',-1)">−</button>
                    <span class="m-qty-num" id="qty_${d.itemId}">${qtyPlano}</span>
                    <button class="m-qty-btn" onclick="cambiarCantidad('${d.itemId}',+1)">+</button>
               </div>`
            : `<button type="button" class="m-dish-pick">Elegir <i class="fa-solid fa-chevron-right"></i></button>`;
        const idAttr = simple && d.itemId ? `menuItem_${d.itemId}` : `dish_${d.id}`;
        const hint = simple ? (d.conAdiciones ? "Toca para agregar adiciones o nota" : "Toca para agregar nota") : resumenOpciones(d);
        return `
        <div class="m-menu-item m-dish ${qtyPlano > 0 ? "selected" : ""}" id="${idAttr}" data-dish="${d.id}">
            ${img}
            <div class="m-menu-item-info">
                <div class="m-menu-item-name">${esc(d.nombre)} <span class="m-dish-badge" data-badge="${d.id}" style="display:none"></span></div>
                <div class="m-menu-item-price">${precioTexto(d)}</div>
                <div class="m-dish-hint">${esc(hint)}</div>
            </div>
            ${control}
        </div>`;
    }

    window.renderMenuMesero = function () {
        const el = document.getElementById("meseroMenuList");
        if (!el) return;

        if (estadoCarga === "cargando") {
            el.innerHTML = `<div class="m-menu-empty"><p>Cargando carta…</p></div>`;
            return;
        }
        if (estadoCarga === "error") {
            el.innerHTML = `<div class="m-menu-empty"><p>No se pudo cargar la carta.</p>
                <button class="m-dish-pick" style="margin-top:10px" onclick="recargarCartaMesero()">Reintentar</button></div>`;
            return;
        }

        const lista = platosFiltrados();
        const q = meseroSearchTerm;
        if (lista.length === 0) {
            el.innerHTML = `<div class="m-menu-empty"><div style="font-size:36px;margin-bottom:8px"><i class="fa-solid fa-magnifying-glass"></i></div><p>No se encontraron platos</p></div>`;
            return;
        }

        let html = "";
        if (q) html += `<div class="m-menu-aviso">${lista.length} resultado${lista.length === 1 ? "" : "s"} en toda la carta</div>`;

        // "Recientes": atajo a lo último que pidió este mesero
        if (!q && meseroCatActual === "todos" && grupoActual === "todos") {
            const rec = leerRecientes().map(n => CARTA.find(d => d.nombre === n)).filter(Boolean).slice(0, 6);
            if (rec.length) {
                html += `<div class="m-recientes"><span class="m-recientes-t"><i class="fa-solid fa-clock-rotate-left"></i> Recientes</span>` +
                    rec.map(d => `<button type="button" class="m-reciente-chip" data-dish="${d.id}">${esc(d.nombre)}</button>`).join("") +
                    `</div>`;
            }
        }

        const sepa = !q && meseroCatActual === "todos";
        let catAnt = null;
        lista.forEach(d => {
            if (sepa && d.cat !== catAnt) {
                html += `<div class="m-menu-section-divider"><span>${(typeof CAT_LABELS !== "undefined" && CAT_LABELS[d.cat]) || esc(labelCat(d.cat))}</span><span class="m-menu-section-divider-line"></span></div>`;
                catAnt = d.cat;
            }
            html += filaPlato(d);
        });
        el.innerHTML = html;
        refrescarBadges();
    };

    // Cuántas unidades de cada plato lleva el pedido (incluye variantes y personalizados)
    function refrescarBadges() {
        const cuenta = {};
        Object.keys(carrito).forEach(id => {
            const q = carrito[id] || 0;
            if (q <= 0) return;
            const it = MENU_ITEMS.find(i => i.id === id);
            if (it && it.dishId) cuenta[it.dishId] = (cuenta[it.dishId] || 0) + q;
        });
        document.querySelectorAll(".m-dish[data-dish]").forEach(row => {
            const n = cuenta[row.dataset.dish] || 0;
            row.classList.toggle("selected", n > 0);
            const b = row.querySelector(".m-dish-badge");
            if (!b) return;
            const d = CARTA.find(x => x.id === row.dataset.dish);
            const simple = d && esSimple(d) && d.itemId;
            const extra = simple ? n - (carrito[d.itemId] || 0) : n;   // en simples el contador ya se ve
            b.style.display = extra > 0 ? "inline-block" : "none";
            b.textContent = extra > 0 ? extra + " en pedido" : "";
        });
    }

    // Cada vez que cambia el pedido, se refrescan los contadores
    const _actualizarCarrito = window.actualizarCarritoMesero;
    window.actualizarCarritoMesero = function () {
        _actualizarCarrito.apply(this, arguments);
        refrescarBadges();
    };

    // ── Filtros: Grupo → Categoría → Búsqueda ─────────────────────────
    let filtrosListos = false;
    window.initMenuFilters = function () {
        if (filtrosListos) return;
        filtrosListos = true;

        const groupTabs = document.querySelectorAll(".m-group-tab");
        const chips     = document.querySelectorAll(".m-cat-tab");
        const searchInput = document.getElementById("meseroSearchInput");
        const searchClear = document.getElementById("meseroSearchClear");

        // El chip "Adiciones" va con Postres (como en el comensal, no con Bebidas)
        chips.forEach(c => { if (c.dataset.cat === "adiciones") c.dataset.group = "postres"; });

        // Buscador + filtros quedan fijos arriba mientras se baja por la carta
        const barra = searchInput && searchInput.closest(".m-search-wrap");
        const grupos = document.getElementById("meseroGroupTabs");
        const cats = document.getElementById("meseroCatTabs");
        if (barra && grupos && cats && !barra.parentElement.classList.contains("m-filtros-sticky")) {
            const wrap = document.createElement("div");
            wrap.className = "m-filtros-sticky";
            barra.parentNode.insertBefore(wrap, barra);
            wrap.append(barra, grupos, cats);
            const ajustar = () => {
                const h = document.querySelector(".m-header");
                wrap.style.top = (h ? h.offsetHeight : 0) + "px";
            };
            ajustar();
            window.addEventListener("resize", ajustar);
        }

        function mostrarChipsDelGrupo(grupo) {
            chips.forEach(chip => {
                const esTodos = chip.dataset.cat === "todos";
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
                grupoActual = btn.dataset.group;
                mostrarChipsDelGrupo(grupoActual);
                meseroCatActual = "todos";
                activarChip("todos");
                window.renderMenuMesero();
                cats && cats.scrollTo({ left: 0, behavior: "smooth" });
            });
        });
        chips.forEach(chip => {
            chip.addEventListener("click", () => {
                meseroCatActual = chip.dataset.cat;
                activarChip(chip.dataset.cat);
                window.renderMenuMesero();
            });
        });

        if (searchInput) {
            searchInput.addEventListener("input", () => {
                meseroSearchTerm = searchInput.value.trim();
                if (searchClear) searchClear.style.display = meseroSearchTerm ? "flex" : "none";
                window.renderMenuMesero();
            });
        }
        if (searchClear) {
            searchClear.addEventListener("click", () => {
                if (searchInput) { searchInput.value = ""; searchInput.focus(); }
                meseroSearchTerm = "";
                searchClear.style.display = "none";
                window.renderMenuMesero();
            });
        }

        // Tocar un plato (o un "reciente") abre la hoja de elecciones
        document.getElementById("meseroMenuList")?.addEventListener("click", (e) => {
            if (e.target.closest(".m-qty-control")) return;     // los +/− de los platos simples
            const fila = e.target.closest("[data-dish]");
            if (fila) abrirHoja(fila.dataset.dish);
        });
    };

    // ══════════════════════════════════════════════════════════
    // 3) HOJA DE ELECCIONES (lo que el comensal ve en su modal)
    // ══════════════════════════════════════════════════════════
    function saboresHelado(sinPistachoOreo) {
        return CARTA.filter(d => d.cat === "gelatos" && d.variantes && !d.proximamente && !/premium/i.test(d.nombre))
            .map(d => d.nombre)
            .filter(n => !sinPistachoOreo || !/pistacho|oreo/i.test(n));
    }

    function labelVariante(h) { return h.d.variantes ? h.d.variantes[h.vi].label : null; }
    function saboresDeVariante(h) {
        const l = labelVariante(h);
        return (l && h.d.saboresVar && h.d.saboresVar[l]) || null;
    }

    function aplicarVariante(h, i) {
        h.vi = i;
        const l = labelVariante(h);
        const sabores = saboresDeVariante(h);
        if (!sabores || !sabores.includes(h.sabor)) h.sabor = null;
        const activos = (h.d.extrasVar && h.d.extrasVar[l]) || [];
        Object.keys(EXTRAS_DEF).forEach(k => {
            h[k] = activos.includes(k) ? (h[k] || EXTRAS_DEF[k].defecto) : null;
        });
    }

    function precioUnitario(h) {
        const base = h.d.variantes ? h.d.variantes[h.vi].price : h.d.precio;
        return base + totalAdiciones(h);
    }
    function totalAdiciones(h) {
        return Object.entries(h.adic).reduce((s, [id, q]) => {
            const a = ADICIONES.find(x => x.id === id);
            return s + (a && q > 0 ? a.price * q : 0);
        }, 0);
    }

    function abrirHoja(dishId) {
        const d = CARTA.find(x => x.id === dishId);
        if (!d) return;
        hoja = { d, vi: 0, papa: null, sabor: null, hielo: d.hielo ? "Con hielo" : null,
                 azucar: null, coco: null, salsa: null, helado: null, saborTorta: null,
                 copas: d.copas ? COPAS_DEFECTO : null, ensalada: "si", adic: {}, qty: 1, nota: "", falta: new Set() };
        if (d.variantes) aplicarVariante(hoja, 0);
        asegurarHojaDOM();
        pintarHoja();
        document.getElementById("mSheet").classList.add("active");
        document.body.classList.add("m-sheet-open");
    }
    function cerrarHoja() {
        document.getElementById("mSheet")?.classList.remove("active");
        document.body.classList.remove("m-sheet-open");
        hoja = null;
    }

    function asegurarHojaDOM() {
        if (document.getElementById("mSheet")) return;
        const ov = document.createElement("div");
        ov.className = "m-sheet-overlay";
        ov.id = "mSheet";
        ov.innerHTML = `
            <div class="m-sheet" role="dialog" aria-modal="true">
                <div class="m-sheet-head">
                    <img id="mSheetImg" class="m-sheet-img" alt="">
                    <div class="m-sheet-titles">
                        <div class="m-sheet-name" id="mSheetName"></div>
                        <div class="m-sheet-sub" id="mSheetSub"></div>
                    </div>
                    <button type="button" class="m-sheet-close" id="mSheetClose" aria-label="Cerrar"><i class="fa-solid fa-xmark"></i></button>
                </div>
                <div class="m-sheet-body" id="mSheetBody"></div>
                <div class="m-sheet-foot">
                    <div class="m-sheet-qty">
                        <span class="m-sheet-qty-label" id="mSheetQtyLabel">Cantidad</span>
                        <div class="m-qty-control">
                            <button type="button" class="m-qty-btn" data-act="qty" data-d="-1">−</button>
                            <span class="m-qty-num" id="mSheetQty">1</span>
                            <button type="button" class="m-qty-btn" data-act="qty" data-d="1">+</button>
                        </div>
                    </div>
                    <button type="button" class="m-sheet-add" id="mSheetAdd">Agregar</button>
                </div>
            </div>`;
        document.body.appendChild(ov);

        ov.addEventListener("click", (e) => {
            if (e.target === ov || e.target.closest("#mSheetClose")) { cerrarHoja(); return; }
            if (e.target.closest("#mSheetAdd")) { agregarDesdeHoja(); return; }
            const b = e.target.closest("[data-act]");
            if (!b || !hoja) return;
            manejarAccion(b.dataset.act, b.dataset.v, b.dataset.d);
        });
        ov.addEventListener("input", (e) => {
            if (e.target.id === "mSheetNota" && hoja) hoja.nota = e.target.value;
        });
    }

    function manejarAccion(act, v, dlt) {
        const h = hoja;
        h.falta.delete(act);
        switch (act) {
            case "var":    aplicarVariante(h, parseInt(v)); h.falta.delete("sabor"); break;
            case "ens":    h.ensalada = v; break;
            case "papa":   h.papa = v; break;
            case "sabor":  h.sabor = v; break;
            case "hielo":  h.hielo = v; break;
            case "azucar": h.azucar = v; break;
            case "coco":   h.coco = v; break;
            case "salsa":  h.salsa = v; break;
            case "helado": h.helado = v; break;
            case "torta":  h.saborTorta = v; break;
            case "copas":  h.copas = Math.min(COPAS_MAX, Math.max(COPAS_MIN, (h.copas || COPAS_DEFECTO) + parseInt(dlt))); break;
            case "qty":    h.qty = Math.min(20, Math.max(1, h.qty + parseInt(dlt))); break;
            case "adic": {
                const actual = h.adic[v] || 0;
                h.adic[v] = Math.min(10, Math.max(0, actual + parseInt(dlt)));
                break;
            }
        }
        pintarHoja();
    }

    function pintarHoja() {
        const h = hoja, d = h.d;
        const body = document.getElementById("mSheetBody");
        const scroll = body.scrollTop;

        document.getElementById("mSheetName").textContent = d.nombre;
        const img = document.getElementById("mSheetImg");
        if (d.poster) { img.src = d.poster; img.style.display = ""; } else { img.style.display = "none"; }

        const chips = (clave, titulo, opts, actual, obligatorio) => {
            const falta = h.falta.has(clave);
            return `<div class="m-sh-sec ${falta ? "falta" : ""}" data-sec="${clave}">
                <div class="m-sh-title">${titulo}${obligatorio ? ' <em>obligatorio</em>' : ""}</div>
                <div class="m-sh-chips">${opts.map(o => `
                    <button type="button" class="m-sh-chip ${o.v === actual ? "active" : ""}" data-act="${clave}" data-v="${esc(o.v)}">
                        ${esc(o.t || o.v)}${o.sub ? `<small>${o.sub}</small>` : ""}
                    </button>`).join("")}
                </div></div>`;
        };

        let html = "";

        if (d.variantes) {
            html += chips("var", esc(d.etiqueta || "Elige una opción"),
                d.variantes.map((v, i) => ({ v: String(i), t: v.label, sub: fmt(v.price) })), String(h.vi));
        }
        if (d.ensalada) {
            html += chips("ens", "🥗 ¿Con ensalada?", [{ v: "si", t: "Con ensalada" }, { v: "no", t: "Sin ensalada" }], h.ensalada);
        }
        if (d.papas.length) {
            html += chips("papa", "Tipo de papa", d.papas.map(k => ({ v: NOMBRE_PAPA[k] || k })), h.papa, true);
        }
        const sabores = saboresDeVariante(h);
        if (sabores) html += chips("sabor", "Sabor", sabores.map(s => ({ v: s })), h.sabor, true);
        Object.keys(EXTRAS_DEF).forEach(k => {
            if (h[k]) html += chips(k, EXTRAS_DEF[k].titulo, EXTRAS_DEF[k].opciones.map(o => ({ v: o })), h[k]);
        });
        if (d.hielo) html += chips("hielo", "Hielo", [{ v: "Con hielo" }, { v: "Sin hielo" }], h.hielo);
        if (d.salsa) html += chips("salsa", "Salsa", SALSAS.map(s => ({ v: s })), h.salsa, true);
        if (d.heladoSangria) html += chips("helado", "Sabor del helado", saboresHelado(true).map(s => ({ v: s })), h.helado, true);
        if (d.saborTorta) html += chips("torta", "Sabor del helado", saboresHelado(false).map(s => ({ v: s })), h.saborTorta, true);

        if (d.copas) {
            const n = h.copas;
            html += `<div class="m-sh-sec" data-sec="copas">
                <div class="m-sh-title">Copas en la jarra</div>
                <div class="m-sh-copas">
                    <button type="button" class="m-qty-btn" data-act="copas" data-d="-1" ${n <= COPAS_MIN ? "disabled" : ""}>−</button>
                    <span class="m-sh-copas-n">${n} ${n === 1 ? "copa" : "copas"}</span>
                    <button type="button" class="m-qty-btn" data-act="copas" data-d="1" ${n >= COPAS_MAX ? "disabled" : ""}>+</button>
                </div>
                <div class="m-sh-vasos">${Array.from({ length: COPAS_MAX }, (_, i) => `<span class="${i < n ? "on" : ""}">🥂</span>`).join("")}</div>
            </div>`;
        }

        if (d.conAdiciones) {
            const fila = a => `
                <div class="m-sh-adic ${(h.adic[a.id] || 0) > 0 ? "activo" : ""}">
                    <div class="m-sh-adic-info"><span>${a.label}</span><small>+${fmt(a.price)} c/u</small></div>
                    <div class="m-qty-control">
                        <button type="button" class="m-qty-btn" data-act="adic" data-v="${a.id}" data-d="-1">−</button>
                        <span class="m-qty-num">${h.adic[a.id] || 0}</span>
                        <button type="button" class="m-qty-btn" data-act="adic" data-v="${a.id}" data-d="1">+</button>
                    </div>
                </div>`;
            html += `<div class="m-sh-sec"><div class="m-sh-title">🍦 Adiciones <small>(opcional)</small></div>
                <div class="m-sh-sub2">Bolas de gelato</div>${ADICIONES_GELATO.map(fila).join("")}
                <div class="m-sh-sub2">Salsas de la casa <small>las prepara el bar</small></div>${ADICIONES_SALSA.map(fila).join("")}
            </div>`;
        }

        html += `<div class="m-sh-sec">
            <div class="m-sh-title"><i class="fa-solid fa-pen"></i> Nota para cocina <small>(opcional)</small></div>
            <textarea id="mSheetNota" class="m-sh-nota" rows="2" maxlength="120"
                placeholder="Ej: sin cebolla, bien cocido, sin salsa…">${esc(h.nota)}</textarea>
        </div>`;

        body.innerHTML = html;
        body.scrollTop = scroll;

        // Cabecera / pie
        document.getElementById("mSheetSub").textContent = fmt(precioUnitario(h)) + (h.qty > 1 ? ` c/u` : "");
        document.getElementById("mSheetQty").textContent = h.qty;
        document.getElementById("mSheetQtyLabel").textContent = d.copas ? "Jarras" : "Cantidad";
        document.getElementById("mSheetAdd").textContent = `Agregar · ${fmt(precioUnitario(h) * h.qty)}`;
    }

    // Arma nombre/precio/nota EXACTAMENTE como lo arma el comensal
    function construirItem(h) {
        const d = h.d;
        let name = d.nombre, priceNum = d.precio;
        if (d.variantes) {
            const v = d.variantes[h.vi];
            name = `${d.nombre} (${v.label})`;
            priceNum = v.price;
        }
        if (d.saborTorta && h.saborTorta) name = `${d.nombre} · helado de ${h.saborTorta}`;

        const partes = [];
        if (saboresDeVariante(h) && h.sabor) partes.push(h.sabor);
        if (d.heladoSangria && h.helado)     partes.push(`Helado de ${h.helado}`);
        if (d.papas.length && h.papa)        partes.push(h.papa);
        if (d.salsa && h.salsa)              partes.push(NOMBRE_SALSA[h.salsa] || h.salsa);
        if (d.hielo && h.hielo)              partes.push(h.hielo);
        if (h.azucar)                        partes.push(h.azucar);
        if (h.coco)                          partes.push(h.coco);
        if (d.copas && h.copas)              partes.push(`${h.copas} ${h.copas === 1 ? "copa" : "copas"}`);
        const adic = Object.entries(h.adic).filter(([, q]) => q > 0).map(([id, q]) => {
            const a = ADICIONES.find(x => x.id === id);
            if (!a) return "";
            const nombre = a.bar ? `Salsa ${a.label} (bar)` : a.label;
            return q > 1 ? `${q}x ${nombre}` : `+ ${nombre}`;
        }).filter(Boolean).join(", ");
        if (adic) partes.push(adic);
        if (partes.length) name += " · " + partes.join(" · ");

        let nota = (h.nota || "").trim();
        if (d.ensalada) {
            const s = h.ensalada === "no" ? "Sin ensalada" : "Con ensalada";
            nota = nota ? `${nota} · ${s}` : s;
        }
        return { name, priceNum: priceNum + totalAdiciones(h), nota };
    }

    function faltantes(h) {
        const d = h.d, f = [];
        if (d.papas.length && !h.papa)          f.push(["papa",   "Elige el tipo de papa"]);
        if (saboresDeVariante(h) && !h.sabor)    f.push(["sabor",  "Elige el sabor"]);
        if (d.salsa && !h.salsa)                 f.push(["salsa",  "Elige la salsa (o “Ninguna”)"]);
        if (d.heladoSangria && !h.helado)        f.push(["helado", "Elige el sabor del helado"]);
        if (d.saborTorta && !h.saborTorta)       f.push(["torta",  "Elige el sabor del helado"]);
        return f;
    }

    // Busca (o crea) el ítem del pedido para esta combinación exacta
    function itemParaPedido(d, it) {
        const plano = MENU_ITEMS.find(i => !i.virtual && i.name === it.name && i.priceNum === it.priceNum);
        if (plano && !it.nota) return plano;
        let v = MENU_ITEMS.find(i => i.virtual && i.name === it.name && i.priceNum === it.priceNum && (i.nota || "") === it.nota);
        if (!v) {
            v = { id: "v" + (++vCont), virtual: true, name: it.name, price: fmt(it.priceNum),
                  priceNum: it.priceNum, poster: d.poster, categoria: d.cat, dishId: d.id, nota: it.nota };
            MENU_ITEMS.push(v);
        }
        return v;
    }

    function agregarDesdeHoja() {
        const h = hoja;
        if (!h) return;
        const f = faltantes(h);
        if (f.length) {
            h.falta = new Set(f.map(x => x[0]));
            pintarHoja();
            document.querySelector("#mSheetBody .m-sh-sec.falta")?.scrollIntoView({ behavior: "smooth", block: "center" });
            mostrarToast(f[0][1], "fa-circle-exclamation");
            return;
        }
        const it = construirItem(h);
        const item = itemParaPedido(h.d, it);
        carrito[item.id] = (carrito[item.id] || 0) + h.qty;
        guardarReciente(h.d);
        mostrarToast(`Agregado: ${h.qty > 1 ? h.qty + "× " : ""}${it.name}`, "fa-circle-plus");
        cerrarHoja();
        actualizarCarritoMesero();
    }

    // ── Arranque ───────────────────────────────────────────────────────
    cargarCarta();
})();
