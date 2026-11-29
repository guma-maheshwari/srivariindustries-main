/**
 * Srivari Industries (SI+) — B2B Corporate & Procurement Portal Script
 * Handles Navigation, Mega Menu, Product Catalog Filtering, Spec Quick-View,
 * Persistent B2B RFQ Basket, and Verified Form Submissions.
 */

const RECIPIENT_EMAIL = "srivarindustries2026@gmail.com";
const WHATSAPP_NUMBER = "918143302247";
const STORAGE_KEY = "srivari_rfq_basket_v2";
const LEGACY_STORAGE_KEY = "srivari_rfq_basket";

let rfqBasket = [];
let currentCategory = "all";
let currentSearch = "";
let isCartSubmitting = false;
let isContactSubmitting = false;
let lastFocusedElement = null;

function getBasePath() {
    return document.body?.dataset?.basePath || "";
}

function resolveAssetPath(relPath) {
    if (!relPath) return "";
    if (/^https?:\/\//i.test(relPath)) return relPath;
    return `${getBasePath()}${relPath}`;
}

function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// ==========================================================================
// STORAGE & MIGRATION
// ==========================================================================
function loadBasket() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                rfqBasket = parsed.filter(item => item && item.id && item.quantity > 0);
                return;
            }
        }

        // Migrate legacy v1 items cleanly if present
        const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacyRaw) {
            const legacyParsed = JSON.parse(legacyRaw);
            if (Array.isArray(legacyParsed)) {
                rfqBasket = legacyParsed
                    .map(item => {
                        const prod = PRODUCTS_DATA.find(p => p.id === item.id);
                        if (!prod) return null;
                        return {
                            lineId: makeLineId(prod.id, prod.variants.sizes[0], prod.variants.colors[0]),
                            id: prod.id,
                            title: prod.title,
                            image: prod.imageSm || prod.image,
                            gsm: prod.specs.gsm || prod.specs.material,
                            selectedSize: prod.variants.sizes[0] || "",
                            selectedColor: prod.variants.colors[0] || "",
                            quantity: Math.max(1, parseInt(item.quantity, 10) || 100),
                            notes: ""
                        };
                    })
                    .filter(Boolean);
                saveBasket(false);
                localStorage.removeItem(LEGACY_STORAGE_KEY);
            }
        }
    } catch (err) {
        rfqBasket = [];
    }
}

function saveBasket(refreshUI = true) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(rfqBasket));
    } catch (err) {
        console.error("Unable to persist RFQ basket:", err);
    }
    if (refreshUI) {
        updateBasketUI();
    }
}

function makeLineId(productId, size, color) {
    return `${productId}__${size || "std"}__${color || "std"}`;
}

// ==========================================================================
// INITIALIZATION
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
    loadBasket();
    initStickyHeader();
    initScrollSpy();
    initMegaMenu();
    initMobileDrawer();
    initCatalog();
    initSpecModal();
    initRFQDrawer();
    initProductDetailConfigurator();
    initFAQAccordion();
    initContactForm();
    updateBasketUI();
});

// ==========================================================================
// HEADER, SCROLL-SPY, MEGA MENU & MOBILE DRAWER
// ==========================================================================
function initStickyHeader() {
    const header = document.querySelector(".site-header");
    if (!header) return;

    const onScroll = () => {
        header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
}

function initScrollSpy() {
    const sections = ["home", "about", "products", "manufacturing", "faq", "contact"]
        .map(id => document.getElementById(id))
        .filter(Boolean);
    if (sections.length === 0) return;

    const navLinks = Array.from(document.querySelectorAll(".primary-nav .nav-link"));

    const updateActive = () => {
        const scrollPos = window.scrollY + 140;
        let currentId = "home";
        for (const sec of sections) {
            if (sec.offsetTop <= scrollPos) {
                currentId = sec.id;
            }
        }
        navLinks.forEach(link => {
            const href = link.getAttribute("href") || "";
            const isProductsTrigger = link.classList.contains("mega-trigger");
            const active = isProductsTrigger ? currentId === "products" : href === `#${currentId}`;
            link.classList.toggle("active", active);
        });
    };

    window.addEventListener("scroll", updateActive, { passive: true });
    updateActive();
}

function initMegaMenu() {
    const megaItem = document.querySelector(".nav-item-mega");
    if (!megaItem) return;

    const trigger = megaItem.querySelector(".mega-trigger");
    const menu = megaItem.querySelector(".mega-menu");
    if (!trigger || !menu) return;

    let closeTimer = null;

    const openMenu = () => {
        clearTimeout(closeTimer);
        megaItem.classList.add("mega-open");
        trigger.setAttribute("aria-expanded", "true");
    };

    const closeMenu = () => {
        clearTimeout(closeTimer);
        megaItem.classList.remove("mega-open");
        trigger.setAttribute("aria-expanded", "false");
    };

    megaItem.addEventListener("mouseenter", openMenu);
    megaItem.addEventListener("mouseleave", () => {
        closeTimer = setTimeout(closeMenu, 140);
    });

    trigger.addEventListener("click", (e) => {
        e.preventDefault();
        if (megaItem.classList.contains("mega-open")) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    menu.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            closeMenu();
        });
    });

    document.addEventListener("click", (e) => {
        if (!megaItem.contains(e.target)) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && megaItem.classList.contains("mega-open")) {
            closeMenu();
            trigger.focus();
        }
    });
}

function initMobileDrawer() {
    const openBtn = document.getElementById("mobileMenuBtn");
    const closeBtn = document.getElementById("mobileDrawerClose");
    const drawer = document.getElementById("mobileNavDrawer");
    const backdrop = document.getElementById("globalBackdrop");
    const catToggle = document.getElementById("mobileCatToggle");
    const catPanel = document.getElementById("mobileCatPanel");

    if (!openBtn || !drawer) return;

    const openDrawer = () => {
        lastFocusedElement = document.activeElement;
        drawer.classList.add("is-open");
        drawer.setAttribute("aria-hidden", "false");
        openBtn.setAttribute("aria-expanded", "true");
        if (backdrop) backdrop.classList.add("is-open");
        document.body.classList.add("drawer-open");
        document.body.style.overflow = "hidden";
        closeBtn?.focus();
    };

    const closeDrawer = () => {
        drawer.classList.remove("is-open");
        drawer.setAttribute("aria-hidden", "true");
        openBtn.setAttribute("aria-expanded", "false");
        if (backdrop && !document.getElementById("rfqDrawer")?.classList.contains("is-open")) {
            backdrop.classList.remove("is-open");
            document.body.classList.remove("drawer-open");
            document.body.style.overflow = "";
        }
        if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
            lastFocusedElement.focus();
        }
    };

    openBtn.addEventListener("click", openDrawer);
    closeBtn?.addEventListener("click", closeDrawer);
    backdrop?.addEventListener("click", () => {
        if (drawer.classList.contains("is-open")) closeDrawer();
    });

    drawer.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeDrawer);
    });

    if (catToggle && catPanel) {
        catToggle.addEventListener("click", () => {
            const expanded = catToggle.getAttribute("aria-expanded") === "true";
            catToggle.setAttribute("aria-expanded", String(!expanded));
            catPanel.classList.toggle("is-open", !expanded);
        });
    }

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && drawer.classList.contains("is-open")) {
            closeDrawer();
        }
    });
}

// ==========================================================================
// PRODUCT CATALOG (SEARCH, CATEGORY FILTER, RESULT COUNT)
// ==========================================================================
function initCatalog() {
    const grid = document.getElementById("productGrid");
    if (!grid || typeof PRODUCTS_DATA === "undefined") return;

    // Support URL ?category=... deep links
    const params = new URLSearchParams(window.location.search);
    const initialCat = params.get("category");
    if (initialCat && PRODUCT_CATEGORIES.some(c => c.id === initialCat)) {
        currentCategory = initialCat;
    }

    renderCategoryTabs();

    const searchInput = document.getElementById("searchInput");
    const clearBtn = document.getElementById("searchClearBtn");

    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            currentSearch = e.target.value.trim().toLowerCase();
            if (clearBtn) {
                clearBtn.classList.toggle("is-visible", currentSearch.length > 0);
            }
            filterAndRenderProducts();
        });
    }

    if (clearBtn && searchInput) {
        clearBtn.addEventListener("click", () => {
            searchInput.value = "";
            currentSearch = "";
            clearBtn.classList.remove("is-visible");
            filterAndRenderProducts();
            searchInput.focus();
        });
    }

    filterAndRenderProducts();
}

function renderCategoryTabs() {
    const tabContainer = document.getElementById("categoryTabs");
    if (!tabContainer) return;

    const counts = { all: PRODUCTS_DATA.length };
    PRODUCT_CATEGORIES.forEach(cat => {
        counts[cat.id] = PRODUCTS_DATA.filter(p => p.category === cat.id).length;
    });

    const tabs = [
        { id: "all", label: "All Products", count: counts.all },
        ...PRODUCT_CATEGORIES.map(c => ({ id: c.id, label: c.label, count: counts[c.id] || 0 }))
    ];

    tabContainer.innerHTML = tabs.map(tab => `
        <button
            type="button"
            class="category-tab ${currentCategory === tab.id ? "active" : ""}"
            data-category="${escapeHtml(tab.id)}"
            aria-pressed="${currentCategory === tab.id ? "true" : "false"}"
        >
            <span>${escapeHtml(tab.label)}</span>
            <span class="category-tab-count">(${tab.count})</span>
        </button>
    `).join("");

    tabContainer.querySelectorAll(".category-tab").forEach(btn => {
        btn.addEventListener("click", () => {
            currentCategory = btn.dataset.category || "all";
            tabContainer.querySelectorAll(".category-tab").forEach(b => {
                const isActive = b === btn;
                b.classList.toggle("active", isActive);
                b.setAttribute("aria-pressed", String(isActive));
            });
            filterAndRenderProducts();
        });
    });
}

function filterAndRenderProducts() {
    let filtered = PRODUCTS_DATA;

    if (currentCategory !== "all") {
        filtered = filtered.filter(p => p.category === currentCategory);
    }

    if (currentSearch) {
        filtered = filtered.filter(p => {
            const haystack = [
                p.title,
                p.shortDesc,
                p.categoryLabel,
                p.specs.material,
                p.specs.gsm,
                p.specs.size,
                p.specs.color,
                p.specs.intendedUse,
                p.specs.packaging
            ].join(" ").toLowerCase();
            return haystack.includes(currentSearch);
        });
    }

    const countEl = document.getElementById("catalogResultCount");
    if (countEl) {
        const catObj = PRODUCT_CATEGORIES.find(c => c.id === currentCategory);
        const catSuffix = catObj ? ` in ${catObj.label}` : "";
        countEl.textContent = `Showing ${filtered.length} of ${PRODUCTS_DATA.length} products${catSuffix}`;
    }

    renderProductGrid(filtered);
}

function renderProductGrid(products) {
    const grid = document.getElementById("productGrid");
    if (!grid) return;

    if (products.length === 0) {
        grid.innerHTML = `
            <div class="empty-catalog-state">
                <h3>No matching products found</h3>
                <p>Adjust your search keyword or select another product category to view our medical disposables range.</p>
                <button type="button" class="btn btn-secondary" id="resetFiltersBtn">Reset Filters</button>
            </div>
        `;
        document.getElementById("resetFiltersBtn")?.addEventListener("click", resetCatalogFilters);
        return;
    }

    grid.innerHTML = products.map(prod => `
        <article class="product-card" data-product-id="${escapeHtml(prod.id)}">
            <div class="product-card-media">
                <a href="${resolveAssetPath(`products/${prod.slug}.html`)}" aria-label="View specifications for ${escapeHtml(prod.title)}">
                    <img
                        src="${resolveAssetPath(prod.imageSm || prod.image)}"
                        srcset="${resolveAssetPath(prod.imageSm || prod.image)} 540w, ${resolveAssetPath(prod.image)} 960w"
                        sizes="(max-width: 640px) 92vw, (max-width: 1120px) 45vw, 380px"
                        alt="${escapeHtml(prod.imageAlt)}"
                        width="540"
                        height="405"
                        loading="eager"
                        decoding="async"
                    >
                </a>
            </div>
            <div class="product-card-body">
                <span class="product-category-tag">${escapeHtml(prod.categoryLabel)}</span>
                <h3 class="product-card-title">
                    <a href="${resolveAssetPath(`products/${prod.slug}.html`)}">${escapeHtml(prod.title)}</a>
                </h3>
                <p class="product-card-desc">${escapeHtml(prod.shortDesc)}</p>

                <div class="product-spec-list">
                    ${prod.cardSpecs.map(s => `
                        <div class="product-spec-cell">
                            <span class="product-spec-label">${escapeHtml(s.label)}</span>
                            <span class="product-spec-val">${escapeHtml(s.value)}</span>
                        </div>
                    `).join("")}
                </div>

                <div class="product-card-actions">
                    <button type="button" class="btn btn-secondary btn-sm js-view-specs" data-id="${escapeHtml(prod.id)}">
                        View Specifications
                    </button>
                    <button type="button" class="btn btn-primary btn-sm js-add-rfq" data-id="${escapeHtml(prod.id)}">
                        Add to RFQ
                    </button>
                </div>
            </div>
        </article>
    `).join("");

    grid.querySelectorAll(".js-view-specs").forEach(btn => {
        btn.addEventListener("click", () => openQuickView(btn.dataset.id));
    });

    grid.querySelectorAll(".js-add-rfq").forEach(btn => {
        btn.addEventListener("click", () => addProductDefaultToRFQ(btn.dataset.id));
    });
}

function resetCatalogFilters() {
    currentCategory = "all";
    currentSearch = "";
    const searchInput = document.getElementById("searchInput");
    const clearBtn = document.getElementById("searchClearBtn");
    if (searchInput) searchInput.value = "";
    if (clearBtn) clearBtn.classList.remove("is-visible");
    renderCategoryTabs();
    filterAndRenderProducts();
}

// Make category links in Mega Menu or Page filter smoothly when already on homepage
window.filterCatalogByCategory = function (categoryId) {
    if (!document.getElementById("productGrid")) return false;
    currentCategory = categoryId || "all";
    renderCategoryTabs();
    filterAndRenderProducts();
    return true;
};

// ==========================================================================
// ACCESSIBLE PRODUCT SPECIFICATION MODAL
// ==========================================================================
function initSpecModal() {
    const modal = document.getElementById("specModal");
    const closeBtn = document.getElementById("closeSpecModal");
    if (!modal) return;

    closeBtn?.addEventListener("click", closeQuickView);
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeQuickView();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("is-open")) {
            closeQuickView();
        }
    });
}

function openQuickView(productId) {
    const prod = PRODUCTS_DATA.find(p => p.id === productId);
    const modal = document.getElementById("specModal");
    const modalBody = document.getElementById("specModalBody");
    if (!prod || !modal || !modalBody) return;

    lastFocusedElement = document.activeElement;

    const sizeOptions = prod.variants?.sizes || ["Universal"];
    const colorOptions = prod.variants?.colors || ["Standard"];

    modalBody.innerHTML = `
        <div class="spec-modal-grid">
            <div>
                <div class="spec-modal-image">
                    <img src="${resolveAssetPath(prod.image)}" alt="${escapeHtml(prod.imageAlt)}" width="960" height="720">
                </div>
                <div style="margin-top: 16px;">
                    <a href="${resolveAssetPath(`products/${prod.slug}.html`)}" class="btn btn-secondary btn-sm btn-block">
                        Open Full Specification Page
                    </a>
                </div>
            </div>

            <div>
                <span class="eyebrow">${escapeHtml(prod.categoryLabel)}</span>
                <h2 id="specModalTitle" style="font-size: 1.5rem; margin-bottom: 8px;">${escapeHtml(prod.title)}</h2>
                <p style="color: var(--text-secondary); font-size: 0.9375rem;">${escapeHtml(prod.shortDesc)}</p>

                <ul class="feature-bullets">
                    ${prod.features.map(f => `
                        <li>
                            <svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
                            <span>${escapeHtml(f)}</span>
                        </li>
                    `).join("")}
                </ul>

                <table class="spec-table" aria-label="Technical Specifications">
                    <tbody>
                        <tr><th scope="row">Material</th><td>${escapeHtml(prod.specs.material)}</td></tr>
                        <tr><th scope="row">GSM / Weight</th><td>${escapeHtml(prod.specs.gsm)}</td></tr>
                        <tr><th scope="row">Available Sizes</th><td>${escapeHtml(prod.specs.size)}</td></tr>
                        <tr><th scope="row">Color Options</th><td>${escapeHtml(prod.specs.color)}</td></tr>
                        <tr><th scope="row">Construction</th><td>${escapeHtml(prod.specs.construction)}</td></tr>
                        <tr><th scope="row">Intended Use</th><td>${escapeHtml(prod.specs.intendedUse)}</td></tr>
                        <tr><th scope="row">Sterility Status</th><td>${escapeHtml(prod.specs.sterility)}</td></tr>
                        <tr><th scope="row">Standard Packaging</th><td>${escapeHtml(prod.specs.packaging)}</td></tr>
                        <tr><th scope="row">Customization</th><td>${escapeHtml(prod.specs.customization)}</td></tr>
                    </tbody>
                </table>

                <div class="variant-selectors">
                    <div class="form-field" style="margin-bottom:0;">
                        <label for="modalSizeSelect">Size / Variant</label>
                        <select id="modalSizeSelect">
                            ${sizeOptions.map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("")}
                        </select>
                    </div>
                    <div class="form-field" style="margin-bottom:0;">
                        <label for="modalColorSelect">Color</label>
                        <select id="modalColorSelect">
                            ${colorOptions.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}
                        </select>
                    </div>
                </div>

                <div class="variant-selectors">
                    <div class="form-field" style="margin-bottom:0;">
                        <label for="modalQtyInput">Estimated Quantity</label>
                        <input type="number" id="modalQtyInput" min="1" step="50" value="500">
                    </div>
                    <div class="form-field" style="margin-bottom:0;">
                        <label for="modalNotesInput">Specification Note (Optional)</label>
                        <input type="text" id="modalNotesInput" placeholder="e.g., Custom GSM or carton print">
                    </div>
                </div>

                <div style="margin-top: 16px; display: flex; gap: 10px; flex-wrap: wrap;">
                    <button type="button" class="btn btn-primary" id="modalAddToRfqBtn">
                        Add to Quote Basket
                    </button>
                    <button type="button" class="btn btn-secondary" id="modalCancelBtn">
                        Close
                    </button>
                </div>
            </div>
        </div>
    `;

    document.getElementById("modalAddToRfqBtn")?.addEventListener("click", () => {
        const size = document.getElementById("modalSizeSelect")?.value || sizeOptions[0];
        const color = document.getElementById("modalColorSelect")?.value || colorOptions[0];
        const qtyRaw = parseInt(document.getElementById("modalQtyInput")?.value, 10);
        const qty = Number.isFinite(qtyRaw) && qtyRaw > 0 ? qtyRaw : 500;
        const notes = document.getElementById("modalNotesInput")?.value.trim() || "";

        addToRFQBasket({ productId: prod.id, size, color, quantity: qty, notes });
        closeQuickView();
    });

    document.getElementById("modalCancelBtn")?.addEventListener("click", closeQuickView);

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    document.body.style.overflow = "hidden";
    document.getElementById("closeSpecModal")?.focus();
}

function closeQuickView() {
    const modal = document.getElementById("specModal");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (!document.getElementById("rfqDrawer")?.classList.contains("is-open")) {
        document.body.style.overflow = "";
    }
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus();
    }
}

// ==========================================================================
// DEDICATED PRODUCT PAGE CONFIGURATOR
// ==========================================================================
function initProductDetailConfigurator() {
    const container = document.getElementById("productDetailRfq");
    if (!container || typeof PRODUCTS_DATA === "undefined") return;

    const productId = container.dataset.productId;
    const prod = PRODUCTS_DATA.find(p => p.id === productId);
    if (!prod) return;

    const addBtn = document.getElementById("detailAddToRfqBtn");
    addBtn?.addEventListener("click", () => {
        const size = document.getElementById("detailSizeSelect")?.value || prod.variants.sizes[0] || "";
        const color = document.getElementById("detailColorSelect")?.value || prod.variants.colors[0] || "";
        const qtyRaw = parseInt(document.getElementById("detailQtyInput")?.value, 10);
        const qty = Number.isFinite(qtyRaw) && qtyRaw > 0 ? qtyRaw : 500;
        const notes = document.getElementById("detailNotesInput")?.value.trim() || "";

        addToRFQBasket({ productId: prod.id, size, color, quantity: qty, notes });
    });
}

// ==========================================================================
// B2B RFQ BASKET & DRAWER
// ==========================================================================
function initRFQDrawer() {
    const openBtns = document.querySelectorAll(".js-open-rfq-drawer");
    const closeBtn = document.getElementById("closeRfqDrawer");
    const backdrop = document.getElementById("globalBackdrop");

    openBtns.forEach(btn => {
        btn.addEventListener("click", () => toggleRFQDrawer(true));
    });
    closeBtn?.addEventListener("click", () => toggleRFQDrawer(false));
    backdrop?.addEventListener("click", () => {
        if (document.getElementById("rfqDrawer")?.classList.contains("is-open")) {
            toggleRFQDrawer(false);
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && document.getElementById("rfqDrawer")?.classList.contains("is-open")) {
            toggleRFQDrawer(false);
        }
    });
}

function toggleRFQDrawer(open) {
    const drawer = document.getElementById("rfqDrawer");
    const backdrop = document.getElementById("globalBackdrop");
    if (!drawer) return;

    if (open) {
        lastFocusedElement = document.activeElement;
        drawer.classList.add("is-open");
        drawer.setAttribute("aria-hidden", "false");
        backdrop?.classList.add("is-open");
        document.body.classList.add("drawer-open");
        document.body.style.overflow = "hidden";
        document.getElementById("closeRfqDrawer")?.focus();
    } else {
        drawer.classList.remove("is-open");
        drawer.setAttribute("aria-hidden", "true");
        backdrop?.classList.remove("is-open");
        document.body.classList.remove("drawer-open");
        document.body.style.overflow = "";
        if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
            lastFocusedElement.focus();
        }
    }
}

function addProductDefaultToRFQ(productId) {
    const prod = PRODUCTS_DATA.find(p => p.id === productId);
    if (!prod) return;
    addToRFQBasket({
        productId: prod.id,
        size: prod.variants?.sizes?.[0] || "Universal",
        color: prod.variants?.colors?.[0] || "Standard",
        quantity: 500,
        notes: ""
    });
}

function addToRFQBasket({ productId, size, color, quantity, notes }) {
    const prod = PRODUCTS_DATA.find(p => p.id === productId);
    if (!prod) return;

    const lineId = makeLineId(prod.id, size, color);
    const existing = rfqBasket.find(item => item.lineId === lineId);

    if (existing) {
        existing.quantity += quantity;
        if (notes) {
            existing.notes = existing.notes ? `${existing.notes}; ${notes}` : notes;
        }
    } else {
        rfqBasket.push({
            lineId,
            id: prod.id,
            title: prod.title,
            image: prod.imageSm || prod.image,
            gsm: prod.specs.gsm || prod.specs.material,
            selectedSize: size || prod.variants?.sizes?.[0] || "Universal",
            selectedColor: color || prod.variants?.colors?.[0] || "Standard",
            quantity: Math.max(1, quantity || 500),
            notes: notes || ""
        });
    }

    saveBasket();
    showToast(`Added "${prod.shortTitle || prod.title}" to Quote Basket`, "success");
    toggleRFQDrawer(true);
}

function updateItemField(lineId, field, value) {
    const item = rfqBasket.find(i => i.lineId === lineId);
    if (!item) return;

    if (field === "quantity") {
        const parsed = parseInt(value, 10);
        if (!Number.isFinite(parsed) || parsed <= 0) {
            removeLineFromBasket(lineId);
            return;
        }
        item.quantity = parsed;
    } else if (field === "selectedSize" || field === "selectedColor") {
        item[field] = value;
        item.lineId = makeLineId(item.id, item.selectedSize, item.selectedColor);
    } else if (field === "notes") {
        item.notes = value;
    }

    saveBasket(field !== "notes");
    if (field === "notes") {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(rfqBasket));
        } catch (err) {
            // ignore
        }
    }
}

function adjustItemQuantity(lineId, delta) {
    const item = rfqBasket.find(i => i.lineId === lineId);
    if (!item) return;
    const nextQty = item.quantity + delta;
    if (nextQty <= 0) {
        removeLineFromBasket(lineId);
    } else {
        item.quantity = nextQty;
        saveBasket();
    }
}

function removeLineFromBasket(lineId) {
    rfqBasket = rfqBasket.filter(i => i.lineId !== lineId);
    saveBasket();
}

function clearRFQBasket() {
    rfqBasket = [];
    saveBasket();
}

function updateBasketUI() {
    const counters = document.querySelectorAll(".rfq-count-badge");
    const count = rfqBasket.length;

    counters.forEach(badge => {
        badge.textContent = String(count);
        badge.classList.toggle("is-empty", count === 0);
    });

    const drawerBody = document.getElementById("rfqDrawerBody");
    if (!drawerBody) return;

    if (count === 0) {
        drawerBody.innerHTML = `
            <div class="rfq-empty">
                <h3>Your Quote Basket is empty</h3>
                <p>Select products from our medical disposables catalog to build a consolidated institutional Request for Quotation (RFQ).</p>
                <button type="button" class="btn btn-primary" id="emptyBasketBrowseBtn">Browse Product Catalog</button>
            </div>
        `;
        document.getElementById("emptyBasketBrowseBtn")?.addEventListener("click", () => {
            toggleRFQDrawer(false);
            const prodSec = document.getElementById("products");
            if (prodSec) {
                prodSec.scrollIntoView({ behavior: "smooth" });
            } else {
                window.location.href = `${getBasePath()}index.html#products`;
            }
        });
        return;
    }

    const totalUnits = rfqBasket.reduce((sum, i) => sum + i.quantity, 0);

    drawerBody.innerHTML = `
        <div class="rfq-items-stack" style="display:flex; flex-direction:column; gap:12px;">
            ${rfqBasket.map(item => {
                const prod = PRODUCTS_DATA.find(p => p.id === item.id);
                const sizes = prod?.variants?.sizes || [item.selectedSize || "Universal"];
                const colors = prod?.variants?.colors || [item.selectedColor || "Standard"];

                return `
                    <div class="rfq-item-card" data-line-id="${escapeHtml(item.lineId)}">
                        <div class="rfq-item-top">
                            <img src="${resolveAssetPath(item.image)}" alt="${escapeHtml(item.title)}" width="64" height="48">
                            <div class="rfq-item-meta">
                                <h3>${escapeHtml(item.title)}</h3>
                                <span class="rfq-item-sub">${escapeHtml(item.gsm)}</span>
                            </div>
                            <button type="button" class="rfq-remove-btn" data-remove="${escapeHtml(item.lineId)}" aria-label="Remove ${escapeHtml(item.title)} from quote basket">
                                <svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                        </div>

                        <div class="rfq-item-controls">
                            <div>
                                <label for="size-${escapeHtml(item.lineId)}">Size / Variant</label>
                                <select id="size-${escapeHtml(item.lineId)}" class="js-item-size" data-line-id="${escapeHtml(item.lineId)}">
                                    ${sizes.map(s => `<option value="${escapeHtml(s)}" ${item.selectedSize === s ? "selected" : ""}>${escapeHtml(s)}</option>`).join("")}
                                </select>
                            </div>
                            <div>
                                <label for="color-${escapeHtml(item.lineId)}">Color</label>
                                <select id="color-${escapeHtml(item.lineId)}" class="js-item-color" data-line-id="${escapeHtml(item.lineId)}">
                                    ${colors.map(c => `<option value="${escapeHtml(c)}" ${item.selectedColor === c ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
                                </select>
                            </div>
                        </div>

                        <div class="rfq-item-controls" style="grid-template-columns: 1fr;">
                            <div>
                                <label for="qty-${escapeHtml(item.lineId)}">Required Quantity (Units / Sets)</label>
                                <div class="rfq-qty-group">
                                    <button type="button" class="rfq-qty-btn js-qty-minus" data-line-id="${escapeHtml(item.lineId)}" aria-label="Decrease quantity by 100">-</button>
                                    <input type="number" id="qty-${escapeHtml(item.lineId)}" class="js-qty-input" data-line-id="${escapeHtml(item.lineId)}" min="1" value="${item.quantity}">
                                    <button type="button" class="rfq-qty-btn js-qty-plus" data-line-id="${escapeHtml(item.lineId)}" aria-label="Increase quantity by 100">+</button>
                                </div>
                            </div>
                        </div>

                        <div class="rfq-item-notes">
                            <label for="notes-${escapeHtml(item.lineId)}" class="sr-only">Product-specific requirements</label>
                            <input type="text" id="notes-${escapeHtml(item.lineId)}" class="js-item-notes" data-line-id="${escapeHtml(item.lineId)}" value="${escapeHtml(item.notes)}" placeholder="Optional specs (e.g., custom GSM, sterile/non-sterile, carton print)">
                        </div>
                    </div>
                `;
            }).join("")}
        </div>

        <div class="rfq-checkout-section">
            <h3>Consolidated Quotation Request</h3>
            <p class="rfq-checkout-note">
                ${count} product line${count > 1 ? "s" : ""} selected (${totalUnits.toLocaleString()} total units). Submitted directly to <strong>${RECIPIENT_EMAIL}</strong>.
            </p>

            <div id="rfqFormFeedback" role="status" aria-live="polite"></div>

            <form id="cartCheckoutForm" name="b2b-rfq-quote" method="POST" action="https://formsubmit.co/${RECIPIENT_EMAIL}" data-netlify="true" netlify-honeypot="bot-field" novalidate>
                <input type="hidden" name="form-name" value="b2b-rfq-quote">
                <p hidden><label>Do not fill this out: <input name="bot-field"></label></p>

                <div class="form-field">
                    <label for="rfqFullName">Full Name *</label>
                    <input type="text" id="rfqFullName" name="full_name" required placeholder="e.g., Dr. Rajesh Kumar">
                </div>
                <div class="form-field">
                    <label for="rfqOrganization">Organization / Hospital Name *</label>
                    <input type="text" id="rfqOrganization" name="organization" required placeholder="e.g., City Care Multi-Specialty Hospital">
                </div>
                <div class="form-grid-2">
                    <div class="form-field">
                        <label for="rfqDesignation">Designation *</label>
                        <input type="text" id="rfqDesignation" name="designation" required placeholder="e.g., Procurement Officer">
                    </div>
                    <div class="form-field">
                        <label for="rfqPhone">Phone Number *</label>
                        <input type="tel" id="rfqPhone" name="phone" required placeholder="+91 98XXXXXXXX">
                    </div>
                </div>
                <div class="form-grid-2">
                    <div class="form-field">
                        <label for="rfqEmail">Email Address *</label>
                        <input type="email" id="rfqEmail" name="email" required placeholder="purchasing@hospital.org">
                    </div>
                    <div class="form-field">
                        <label for="rfqLocation">Delivery Location *</label>
                        <input type="text" id="rfqLocation" name="delivery_location" required placeholder="City, State">
                    </div>
                </div>
                <div class="form-field">
                    <label for="rfqAdditional">Additional Requirements (Optional)</label>
                    <textarea id="rfqAdditional" name="additional_requirements" rows="2" placeholder="Specify packaging, delivery schedule, sample request, or OEM branding..."></textarea>
                </div>

                <button type="submit" class="btn btn-primary btn-block" id="submitRfqBtn">
                    Submit Quotation Request
                </button>
            </form>

            <button type="button" class="rfq-clear-btn" id="clearBasketBtn">Clear Quote Basket</button>
        </div>
    `;

    // Bind item controls
    drawerBody.querySelectorAll("[data-remove]").forEach(btn => {
        btn.addEventListener("click", () => removeLineFromBasket(btn.dataset.remove));
    });
    drawerBody.querySelectorAll(".js-item-size").forEach(sel => {
        sel.addEventListener("change", () => updateItemField(sel.dataset.lineId, "selectedSize", sel.value));
    });
    drawerBody.querySelectorAll(".js-item-color").forEach(sel => {
        sel.addEventListener("change", () => updateItemField(sel.dataset.lineId, "selectedColor", sel.value));
    });
    drawerBody.querySelectorAll(".js-qty-minus").forEach(btn => {
        btn.addEventListener("click", () => adjustItemQuantity(btn.dataset.lineId, -100));
    });
    drawerBody.querySelectorAll(".js-qty-plus").forEach(btn => {
        btn.addEventListener("click", () => adjustItemQuantity(btn.dataset.lineId, 100));
    });
    drawerBody.querySelectorAll(".js-qty-input").forEach(inp => {
        inp.addEventListener("change", () => updateItemField(inp.dataset.lineId, "quantity", inp.value));
    });
    drawerBody.querySelectorAll(".js-item-notes").forEach(inp => {
        inp.addEventListener("input", () => updateItemField(inp.dataset.lineId, "notes", inp.value));
    });
    document.getElementById("clearBasketBtn")?.addEventListener("click", clearRFQBasket);
    document.getElementById("cartCheckoutForm")?.addEventListener("submit", handleCartSubmit);
}

// ==========================================================================
// FORM VALIDATION & SUBMISSION HELPERS
// ==========================================================================
function clearFormErrors(form) {
    form.querySelectorAll("[aria-invalid='true']").forEach(el => el.removeAttribute("aria-invalid"));
    form.querySelectorAll(".field-error").forEach(el => el.remove());
}

function setFieldError(input, message) {
    if (!input) return;
    input.setAttribute("aria-invalid", "true");
    const err = document.createElement("span");
    err.className = "field-error";
    err.textContent = message;
    input.parentElement?.appendChild(err);
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
    const digits = phone.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15;
}

async function submitToEmailBackend(payload) {
    const response = await fetch(`https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        },
        body: JSON.stringify(payload)
    });

    let data = null;
    try {
        data = await response.json();
    } catch (err) {
        data = null;
    }

    const accepted = response.ok && data && (data.success === true || data.success === "true");
    if (!accepted) {
        const msg = data?.message || `Email service returned HTTP ${response.status}.`;
        throw new Error(msg);
    }
    return data;
}

function buildFallbackLinks(subject, bodyText) {
    const mailtoHref = `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
    const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`${subject}\n\n${bodyText}`)}`;
    return { mailtoHref, waHref };
}

async function handleCartSubmit(e) {
    e.preventDefault();
    if (isCartSubmitting) return;

    const form = e.target;
    const feedback = document.getElementById("rfqFormFeedback");
    clearFormErrors(form);
    if (feedback) feedback.innerHTML = "";

    if (rfqBasket.length === 0) {
        showToast("Please add at least one product to your Quote Basket.", "warning");
        return;
    }

    const fullNameEl = document.getElementById("rfqFullName");
    const orgEl = document.getElementById("rfqOrganization");
    const desigEl = document.getElementById("rfqDesignation");
    const emailEl = document.getElementById("rfqEmail");
    const phoneEl = document.getElementById("rfqPhone");
    const locEl = document.getElementById("rfqLocation");
    const addEl = document.getElementById("rfqAdditional");

    const fullName = fullNameEl?.value.trim() || "";
    const org = orgEl?.value.trim() || "";
    const designation = desigEl?.value.trim() || "";
    const email = emailEl?.value.trim() || "";
    const phone = phoneEl?.value.trim() || "";
    const location = locEl?.value.trim() || "";
    const additional = addEl?.value.trim() || "";

    let hasError = false;
    if (!fullName) { setFieldError(fullNameEl, "Please enter your full name."); hasError = true; }
    if (!org) { setFieldError(orgEl, "Please enter your hospital or organization name."); hasError = true; }
    if (!designation) { setFieldError(desigEl, "Please enter your role or designation."); hasError = true; }
    if (!email || !isValidEmail(email)) { setFieldError(emailEl, "Please enter a valid email address."); hasError = true; }
    if (!phone || !isValidPhone(phone)) { setFieldError(phoneEl, "Please enter a valid contact phone number."); hasError = true; }
    if (!location) { setFieldError(locEl, "Please enter the delivery city/state."); hasError = true; }

    if (hasError) {
        form.querySelector("[aria-invalid='true']")?.focus();
        return;
    }

    const submitBtn = document.getElementById("submitRfqBtn");
    const origText = submitBtn.textContent;
    isCartSubmitting = true;
    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting Quotation Request...";

    const itemLines = rfqBasket.map((item, idx) =>
        `${idx + 1}. ${item.title} | Size: ${item.selectedSize} | Color: ${item.selectedColor} | Qty: ${item.quantity.toLocaleString()}${item.notes ? ` | Notes: ${item.notes}` : ""}`
    ).join("\n");

    const totalUnits = rfqBasket.reduce((s, i) => s + i.quantity, 0);
    const subject = `[B2B RFQ] ${org} (${rfqBasket.length} items / ${totalUnits.toLocaleString()} units)`;

    const payload = {
        _subject: subject,
        _template: "table",
        _captcha: "false",
        _replyto: email,
        full_name: fullName,
        organization_hospital: org,
        designation,
        email_address: email,
        phone_number: phone,
        delivery_location: location,
        selected_products_and_quantities: itemLines,
        total_line_items: String(rfqBasket.length),
        total_estimated_units: totalUnits.toLocaleString(),
        additional_requirements: additional || "None specified"
    };

    try {
        await submitToEmailBackend(payload);

        const submittedSummary = rfqBasket.map(i =>
            `<li><strong>${escapeHtml(i.title)}</strong> — ${escapeHtml(i.selectedSize)}, ${escapeHtml(i.selectedColor)} (${i.quantity.toLocaleString()} units)</li>`
        ).join("");

        rfqBasket = [];
        saveBasket(false);
        document.querySelectorAll(".rfq-count-badge").forEach(b => {
            b.textContent = "0";
            b.classList.add("is-empty");
        });

        const drawerBody = document.getElementById("rfqDrawerBody");
        if (drawerBody) {
            drawerBody.innerHTML = `
                <div class="form-alert form-alert-success">
                    <h3 style="color: var(--status-success); margin-bottom: 6px;">Quotation Request Delivered</h3>
                    <p style="margin-bottom: 10px;">
                        Thank you, <strong>${escapeHtml(fullName)}</strong>. Your consolidated RFQ for <strong>${escapeHtml(org)}</strong> has been transmitted to <strong>${RECIPIENT_EMAIL}</strong>.
                    </p>
                    <ul style="padding-left: 18px; margin-bottom: 12px; font-size: 0.875rem;">
                        ${submittedSummary}
                    </ul>
                    <p style="font-size: 0.8125rem; margin-bottom: 14px;">
                        Delivery Location: ${escapeHtml(location)} | Contact: ${escapeHtml(phone)}
                    </p>
                    <button type="button" class="btn btn-primary btn-sm" id="rfqDoneCloseBtn">Return to Catalog</button>
                </div>
            `;
            document.getElementById("rfqDoneCloseBtn")?.addEventListener("click", () => {
                toggleRFQDrawer(false);
                updateBasketUI();
            });
        }
        showToast("Quotation request sent successfully.", "success");
    } catch (err) {
        const plainBody = [
            `Full Name: ${fullName}`,
            `Organization: ${org}`,
            `Designation: ${designation}`,
            `Email: ${email}`,
            `Phone: ${phone}`,
            `Delivery Location: ${location}`,
            "",
            "Selected Products:",
            itemLines,
            "",
            `Additional Requirements: ${additional || "None"}`
        ].join("\n");

        const { mailtoHref, waHref } = buildFallbackLinks(subject, plainBody);

        if (feedback) {
            feedback.innerHTML = `
                <div class="form-alert form-alert-error">
                    <strong>Unable to complete automated dispatch:</strong> ${escapeHtml(err.message)}
                    <p style="margin-top: 6px; font-size: 0.85rem;">
                        Your selected items have been preserved. You can send this exact RFQ immediately using your email client or WhatsApp:
                    </p>
                    <div class="form-alert-actions">
                        <a href="${mailtoHref}" class="btn btn-primary btn-sm">Send via Email Client</a>
                        <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Send via WhatsApp</a>
                    </div>
                </div>
            `;
        }
        showToast("Automated delivery failed. Use the direct email or WhatsApp option below.", "error");
    } finally {
        isCartSubmitting = false;
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origText;
        }
    }
}

// ==========================================================================
// GENERAL WHOLESALE INQUIRY FORM (#contactForm)
// ==========================================================================
function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (isContactSubmitting) return;

        const feedback = document.getElementById("contactFormFeedback");
        clearFormErrors(form);
        if (feedback) feedback.innerHTML = "";

        const nameEl = document.getElementById("contactName");
        const orgEl = document.getElementById("contactOrg");
        const phoneEl = document.getElementById("contactPhone");
        const emailEl = document.getElementById("contactEmail");
        const productEl = document.getElementById("contactProduct");
        const messageEl = document.getElementById("contactMessage");

        const name = nameEl?.value.trim() || "";
        const org = orgEl?.value.trim() || "";
        const phone = phoneEl?.value.trim() || "";
        const email = emailEl?.value.trim() || "";
        const product = productEl?.value || "General Inquiry / Multiple Products";
        const message = messageEl?.value.trim() || "";

        let hasError = false;
        if (!name) { setFieldError(nameEl, "Please enter your full name."); hasError = true; }
        if (!org) { setFieldError(orgEl, "Please enter your hospital, clinic, or company name."); hasError = true; }
        if (!phone || !isValidPhone(phone)) { setFieldError(phoneEl, "Please enter a valid contact phone number."); hasError = true; }
        if (!email || !isValidEmail(email)) { setFieldError(emailEl, "Please enter a valid email address."); hasError = true; }
        if (!message) { setFieldError(messageEl, "Please describe your product requirements and estimated quantities."); hasError = true; }

        if (hasError) {
            form.querySelector("[aria-invalid='true']")?.focus();
            return;
        }

        const submitBtn = document.getElementById("contactSubmitBtn");
        const origText = submitBtn.textContent;
        isContactSubmitting = true;
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting Wholesale Inquiry...";

        const subject = `[Wholesale Inquiry] ${org} — ${product}`;
        const payload = {
            _subject: subject,
            _template: "table",
            _captcha: "false",
            _replyto: email,
            full_name: name,
            organization_hospital: org,
            contact_phone: phone,
            email_address: email,
            primary_product_interest: product,
            requirement_details: message
        };

        try {
            await submitToEmailBackend(payload);
            form.reset();
            if (feedback) {
                feedback.innerHTML = `
                    <div class="form-alert form-alert-success">
                        <strong>Inquiry received.</strong> Your wholesale inquiry for <strong>${escapeHtml(org)}</strong> has been sent to <strong>${RECIPIENT_EMAIL}</strong>. Our sales desk will respond with product specifications and quotation details.
                    </div>
                `;
            }
            showToast("Wholesale inquiry delivered to Srivari Industries.", "success");
        } catch (err) {
            const plainBody = [
                `Full Name: ${name}`,
                `Organization / Hospital: ${org}`,
                `Phone: ${phone}`,
                `Email: ${email}`,
                `Product Interest: ${product}`,
                "",
                `Requirements:\n${message}`
            ].join("\n");

            const { mailtoHref, waHref } = buildFallbackLinks(subject, plainBody);

            if (feedback) {
                feedback.innerHTML = `
                    <div class="form-alert form-alert-error">
                        <strong>Automated submission could not reach the mail relay:</strong> ${escapeHtml(err.message)}
                        <p style="margin-top: 6px; font-size: 0.875rem;">
                            Please send your inquiry directly using your email client or WhatsApp so nothing is lost:
                        </p>
                        <div class="form-alert-actions">
                            <a href="${mailtoHref}" class="btn btn-primary btn-sm">Open Pre-Filled Email</a>
                            <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Send via WhatsApp</a>
                        </div>
                    </div>
                `;
            }
            showToast("Unable to submit via web relay. Direct email and WhatsApp options are shown.", "error");
        } finally {
            isContactSubmitting = false;
            submitBtn.disabled = false;
            submitBtn.textContent = origText;
        }
    });
}

// ==========================================================================
// ACCESSIBLE FAQ ACCORDION
// ==========================================================================
function initFAQAccordion() {
    const triggers = document.querySelectorAll(".faq-trigger");
    triggers.forEach(trigger => {
        trigger.addEventListener("click", () => {
            const item = trigger.closest(".faq-item");
            if (!item) return;
            const isOpen = item.classList.contains("is-open");

            document.querySelectorAll(".faq-item").forEach(other => {
                other.classList.remove("is-open");
                other.querySelector(".faq-trigger")?.setAttribute("aria-expanded", "false");
            });

            if (!isOpen) {
                item.classList.add("is-open");
                trigger.setAttribute("aria-expanded", "true");
            }
        });
    });
}

// ==========================================================================
// TOAST NOTIFICATIONS
// ==========================================================================
function showToast(message, type = "success") {
    let region = document.getElementById("toastRegion");
    if (!region) {
        region = document.createElement("div");
        region.id = "toastRegion";
        region.className = "toast-region";
        region.setAttribute("role", "status");
        region.setAttribute("aria-live", "polite");
        document.body.appendChild(region);
    }

    const toast = document.createElement("div");
    toast.className = `toast-msg toast-${type}`;
    toast.textContent = message;
    region.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 4000);
}
