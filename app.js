// Data Management
class SIBSApp {
  constructor() {
    this.init();
  }

  init() {
    // Initialize data from localStorage
    this.products = JSON.parse(localStorage.getItem('sibs_products')) || [
      { id: 1, name: 'Wireless Mouse', category: 'Electronics', sellingPrice: 25.99, costPrice: 15.00, stock: 45, unit: 'pcs' },
      { id: 2, name: 'USB Cable', category: 'Electronics', sellingPrice: 8.99, costPrice: 3.50, stock: 3, unit: 'pcs' },
      { id: 3, name: 'Rice (Premium)', category: 'Groceries', sellingPrice: 12.50, costPrice: 9.00, stock: 25, unit: 'kg' },
      { id: 4, name: 'Cooking Oil', category: 'Groceries', sellingPrice: 8.99, costPrice: 6.50, stock: 2, unit: 'litre' },
      { id: 5, name: 'Cola Drink', category: 'Beverages', sellingPrice: 2.50, costPrice: 1.50, stock: 100, unit: 'pcs' },
      { id: 6, name: 'Notebook A4', category: 'Stationery', sellingPrice: 3.99, costPrice: 1.80, stock: 50, unit: 'pcs' },
      { id: 7, name: 'Ballpoint Pen', category: 'Stationery', sellingPrice: 1.50, costPrice: 0.50, stock: 4, unit: 'pcs' }
    ];
    
    this.invoices = JSON.parse(localStorage.getItem('sibs_invoices')) || [];
    this.cart = JSON.parse(localStorage.getItem('sibs_cart')) || [];
    
    this.saveData();
  }

  saveData() {
    localStorage.setItem('sibs_products', JSON.stringify(this.products));
    localStorage.setItem('sibs_invoices', JSON.stringify(this.invoices));
    localStorage.setItem('sibs_cart', JSON.stringify(this.cart));
  }

  // Product Methods
  getProducts() {
    return this.products;
  }

  addProduct(product) {
    product.id = Date.now();
    this.products.push(product);
    this.saveData();
  }

  updateProduct(id, updatedProduct) {
    const index = this.products.findIndex(p => p.id === id);
    if (index !== -1) {
      this.products[index] = { ...this.products[index], ...updatedProduct };
      this.saveData();
      return true;
    }
    return false;
  }

  deleteProduct(id) {
    this.products = this.products.filter(p => p.id !== id);
    this.saveData();
  }

  searchProducts(query) {
    if (!query) return this.products;
    const lowerQuery = query.toLowerCase();
    return this.products.filter(p => 
      p.name.toLowerCase().includes(lowerQuery) ||
      p.category.toLowerCase().includes(lowerQuery)
    );
  }

  // Cart Methods
  getCart() {
    return this.cart;
  }

  addToCart(productId, quantity = 1) {
    const product = this.products.find(p => p.id === productId);
    if (!product) return false;

    if (product.stock < quantity) {
      alert(`Insufficient stock! Only ${product.stock} available.`);
      return false;
    }

    const existingItem = this.cart.find(item => item.productId === productId);
    if (existingItem) {
      if (product.stock < existingItem.quantity + quantity) {
        alert(`Insufficient stock! Only ${product.stock} available.`);
        return false;
      }
      existingItem.quantity += quantity;
    } else {
      this.cart.push({
        productId: productId,
        name: product.name,
        price: product.sellingPrice,
        quantity: quantity
      });
    }
    this.saveData();
    return true;
  }

  updateCartItem(productId, quantity) {
    const item = this.cart.find(item => item.productId === productId);
    if (!item) return false;

    const product = this.products.find(p => p.id === productId);
    if (product && product.stock < quantity) {
      alert(`Insufficient stock! Only ${product.stock} available.`);
      return false;
    }

    if (quantity <= 0) {
      this.removeFromCart(productId);
    } else {
      item.quantity = quantity;
    }
    this.saveData();
    return true;
  }

  removeFromCart(productId) {
    this.cart = this.cart.filter(item => item.productId !== productId);
    this.saveData();
  }

  clearCart() {
    this.cart = [];
    this.saveData();
  }

  getCartTotal() {
    return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  // Invoice Methods
  getInvoices() {
    return this.invoices;
  }

  generateInvoice(customerName, discount = 0, paymentMethod = 'Cash') {
    if (this.cart.length === 0) {
      alert('Cart is empty!');
      return null;
    }

    const subtotal = this.getCartTotal();
    const discountAmount = (subtotal * discount) / 100;
    const total = subtotal - discountAmount;

    const invoice = {
      id: Date.now(),
      invoiceNumber: `INV-${Date.now()}`,
      customerName: customerName || 'Walk-in Customer',
      items: [...this.cart],
      subtotal: subtotal,
      discount: discount,
      discountAmount: discountAmount,
      total: total,
      paymentMethod: paymentMethod,
      date: new Date().toISOString()
    };

    // Update product stock
    this.cart.forEach(cartItem => {
      const product = this.products.find(p => p.id === cartItem.productId);
      if (product) {
        product.stock -= cartItem.quantity;
      }
    });

    this.invoices.push(invoice);
    this.clearCart();
    this.saveData();

    return invoice;
  }

  deleteInvoice(id) {
    this.invoices = this.invoices.filter(inv => inv.id !== id);
    this.saveData();
  }

  searchInvoices(query) {
    if (!query) return this.invoices;
    const lowerQuery = query.toLowerCase();
    return this.invoices.filter(inv => 
      inv.invoiceNumber.toLowerCase().includes(lowerQuery) ||
      inv.customerName.toLowerCase().includes(lowerQuery)
    );
  }

  // Statistics
  getStats() {
    const today = new Date().toDateString();
    const todayInvoices = this.invoices.filter(inv => 
      new Date(inv.date).toDateString() === today
    );
    const todaySales = todayInvoices.reduce((sum, inv) => sum + inv.total, 0);
    const lowStockItems = this.products.filter(p => p.stock < 10);
    const categories = [...new Set(this.products.map(p => p.category))];

    return {
      totalProducts: this.products.length,
      categories: categories.length,
      todaySales: todaySales,
      lowStockItems: lowStockItems.length
    };
  }
}

// Initialize app
const app = new SIBSApp();

