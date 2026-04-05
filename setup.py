import os
import re

firebase_js = """<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js"></script>
<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-database.js"></script>
<script>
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
</script>
"""

files = [f for f in os.listdir('.') if f.endswith('.html')]

for f in files:
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    # Add firebase init before </head>
    if 'firebase-app.js' not in content:
        content = content.replace('</head>', firebase_js + '</head>')
    
    # getProducts async version
    async_get_prod = '''async function getProducts() {
      const snap = await db.ref('products').once('value');
      if (snap.exists()) {
        return snap.val() || [];
      } else {
        if (typeof DEFAULT_PRODUCTS !== 'undefined') {
            await db.ref('products').set(DEFAULT_PRODUCTS);
            return DEFAULT_PRODUCTS;
        }
        return [];
      }
    }'''

    # saveProducts async version
    async_save_prod = '''async function saveProducts(p) {
      await db.ref('products').set(p);
    }'''

    # Replace old getProducts
    content = re.sub(r"function getProducts\(\)\s*\{[^\}]*\}\s*return JSON\.parse\(r\);\s*\}", async_get_prod, content, flags=re.DOTALL)
    
    # Replace old saveProducts
    content = re.sub(r"function saveProducts\(p\)\s*\{\s*try.*?\}\s*catch.*?\n\s*\}\s*\}", async_save_prod, content, flags=re.DOTALL)

    # Convert calls to async in index.html (and others where root level runs synchronously)
    # index.html has: "const prods = getProducts();" and "const p = prods.find(x => x.id == id);" inside renderCats, renderProducts, openModal, addToCart
    # Oh wait! We can't simply make all these functions async easily using a generic regex because "const prods = await getProducts();" requires the enclosing function to be async!
    # Instead, we should just let getProducts() be synchronous, return a local array, and load it once. Wait, we can do exactly that!
    
    with open(f, 'w', encoding='utf-8') as file:
        file.write(content)
