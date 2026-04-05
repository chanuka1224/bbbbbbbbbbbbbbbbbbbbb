const DEFAULT_PRODUCTS = [
    { id: 1, name: "Peony Jar Candle – Small", category: "Jar Candles", price: "1800", images: ["https://images.unsplash.com/photo-1602607657895-bb20d7b5c04f?w=800&q=80"], description: "Delicate floral peony scent.\n\nBurn time: ~40 hours\nSize: 100g", scent: "Peony Blossom" },
    { id: 2, name: "Sandalwood Rose Jar Candle", category: "Jar Candles", price: "2800", images: ["https://images.unsplash.com/photo-1574158622682-e40e69881006?w=800&q=80"], description: "Rich sandalwood with rose petals.\n\nBurn time: ~60 hours\nSize: 200g", scent: "Sandalwood Rose" },
    { id: 3, name: "Vanilla Amber Jar Candle", category: "Jar Candles", price: "2400", images: ["https://images.unsplash.com/photo-1603006905003-be475563bc59?w=800&q=80"], description: "Warm vanilla and golden amber.\n\nBurn time: ~55 hours\nSize: 200g", scent: "Vanilla & Amber" },
    { id: 4, name: "Lavender Mist Tea Lights", category: "Tea Lights", price: "900", images: ["https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?w=800&q=80"], description: "Soothing lavender tea lights.\n\nPack of 6\nBurn time: ~4 hours each", scent: "Lavender Mist" },
    { id: 5, name: "Citrus Bloom Tea Lights", category: "Tea Lights", price: "1100", images: ["https://images.unsplash.com/photo-1567225557594-88d73e55f2cb?w=800&q=80"], description: "Fresh citrus and florals.\n\nPack of 12", scent: "Citrus Bloom" },
    { id: 6, name: "Romance Gift Set", category: "Gift Sets", price: "4500", images: ["https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?w=800&q=80"], description: "Curated gift set. Perfect gift.\n\nBeautiful gift box.", scent: "Mixed" }
];

if (!firebase.apps.length) {
    firebase.initializeApp({
        apiKey: "AIzaSyDM4HtrTHEsDWnDFLyxZeleyqcR2lCZ4yw",
        authDomain: "orrinflame-e1b5a.firebaseapp.com",
        databaseURL: "https://orrinflame-e1b5a-default-rtdb.asia-southeast1.firebasedatabase.app",
        projectId: "orrinflame-e1b5a",
        storageBucket: "orrinflame-e1b5a.firebasestorage.app",
        messagingSenderId: "594393050080",
        appId: "1:594393050080:web:4192cacf9d52c9be191985"
    });
}
const db = firebase.database();

let GLOBAL_PRODUCTS = [];
let _locP = localStorage.getItem('of_products');
if (_locP) {
    try { GLOBAL_PRODUCTS = JSON.parse(_locP); } catch (e) { }
} else {
    GLOBAL_PRODUCTS = DEFAULT_PRODUCTS;
}

// Global functions for compatibility
window.getProducts = function () {
    return GLOBAL_PRODUCTS;
};

window.saveProducts = function (p) {
    db.ref('products').set(p);
    // Also save locally so it's instant
    localStorage.setItem('of_products', JSON.stringify(p));
    GLOBAL_PRODUCTS = p;
};

// Listen to Firebase
db.ref('products').on('value', snap => {
    let val = snap.val();
    if (!val) {
        db.ref('products').set(DEFAULT_PRODUCTS);
        val = DEFAULT_PRODUCTS;
    }
    if (val) {
        GLOBAL_PRODUCTS = val;
        localStorage.setItem('of_products', JSON.stringify(val));

        // Refresh UI if necessary methods exist
        if (typeof renderProducts === 'function') renderProducts();
        if (typeof renderCats === 'function') renderCats();

        // For admin panel table refresh without full reload
        if (window.location.pathname.includes('admin.html')) {
            const tb = document.getElementById('invBody');
            if (tb && typeof products !== 'undefined') {
                // Try to reload page or we just let it be, 
                // the admin usually doesn't need realtime inbound updates while modifying.
            }
        }
    }
});
