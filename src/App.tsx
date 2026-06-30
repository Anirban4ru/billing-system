import { useEffect, useState, useMemo } from 'react'
import { Settings, ShoppingCart, Search, Trash2, Printer, Percent, Tag, X } from 'lucide-react'
import type { MenuItem, CartItem } from './types'

function generateReceiptHTML(cart: CartItem[], total: number, tax: number, discount: number) {
  const date = new Date().toLocaleString()
  const itemsHtml = cart.map(item => `
    <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
      <span>${item.quantity}x ${item.name}</span>
      <span>₹${(item.finalPrice * item.quantity).toFixed(2)}</span>
    </div>
  `).join('')

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          font-family: 'Courier New', Courier, monospace;
          font-size: 12px;
          width: 58mm;
          margin: 0;
          padding: 5px;
          color: black;
          background: white;
        }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .bold { font-weight: bold; }
        .divider { border-top: 1px dashed black; margin: 8px 0; }
      </style>
    </head>
    <body>
      <div class="text-center bold" style="font-size: 16px; margin-bottom: 4px;">DESIRE & FLAMES</div>
      <div class="text-center">The Mall Road, Mussoorie</div>
      <div class="text-center" style="margin-bottom: 8px;">GST: 05DEMOGST1234A1Z1</div>
      <div class="divider"></div>
      <div style="margin-bottom: 8px;">Date: ${date}</div>
      <div class="divider"></div>
      ${itemsHtml}
      <div class="divider"></div>
      <div style="display: flex; justify-content: space-between;">
        <span>Subtotal:</span>
        <span>₹${(total - tax + discount).toFixed(2)}</span>
      </div>
      ${discount > 0 ? `
      <div style="display: flex; justify-content: space-between;">
        <span>Discount:</span>
        <span>-₹${discount.toFixed(2)}</span>
      </div>
      ` : ''}
      <div style="display: flex; justify-content: space-between;">
        <span>GST (5%):</span>
        <span>₹${tax.toFixed(2)}</span>
      </div>
      <div class="divider"></div>
      <div style="display: flex; justify-content: space-between; font-size: 14px;" class="bold">
        <span>TOTAL:</span>
        <span>₹${total.toFixed(2)}</span>
      </div>
      <div class="divider"></div>
      <div class="text-center" style="margin-top: 10px;">Thank you for your visit!</div>
    </body>
    </html>
  `
}

export default function App() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [activeCategory, setActiveCategory] = useState<string>('')
  const [search, setSearch] = useState('')
  const [adminOpen, setAdminOpen] = useState(false)

  const fetchMenu = async () => {
    if (window.electronAPI) {
      const items = await window.electronAPI.getMenuItems()
      setMenuItems(items)
      if (items.length > 0 && !activeCategory) {
        setActiveCategory(items[0].category)
      }
    }
  }

  useEffect(() => {
    fetchMenu()
  }, [])

  const categories = useMemo(() => Array.from(new Set(menuItems.map(i => i.category))), [menuItems])

  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase())
      const matchesCat = activeCategory === '' || item.category === activeCategory
      return matchesSearch && matchesCat
    })
  }, [menuItems, activeCategory, search])

  const addToCart = (item: MenuItem) => {
    const finalPrice = calculateFinalPrice(item)
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id)
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)
      }
      return [...prev, { ...item, cartId: Math.random().toString(), quantity: 1, finalPrice }]
    })
  }

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.id !== id))
  }

  const calculateFinalPrice = (item: MenuItem) => {
    if (item.discount_type === 'percentage' && item.discount_value) {
      return item.price * (1 - item.discount_value / 100)
    }
    if (item.discount_type === 'flat' && item.discount_value) {
      return Math.max(0, item.price - item.discount_value)
    }
    return item.price
  }

  const { subtotal, tax, total, totalDiscount } = useMemo(() => {
    let rawSubtotal = 0
    let discountedSubtotal = 0
    cart.forEach(item => {
      rawSubtotal += item.price * item.quantity
      discountedSubtotal += item.finalPrice * item.quantity
    })
    const taxAmt = discountedSubtotal * 0.05 // 5% GST
    return {
      subtotal: rawSubtotal,
      totalDiscount: rawSubtotal - discountedSubtotal,
      tax: taxAmt,
      total: discountedSubtotal + taxAmt
    }
  }, [cart])

  const handleCheckout = async () => {
    if (cart.length === 0) return
    const html = generateReceiptHTML(cart, total, tax, totalDiscount)
    
    if (window.electronAPI) {
      const invoice = { items: cart, total_amount: total, tax_amount: tax, discount_amount: totalDiscount }
      await window.electronAPI.saveInvoice(invoice)
      const res = await window.electronAPI.printReceipt(html)
      if (res.success) {
        setCart([])
      } else {
        alert('Print failed: ' + res.failureReason)
      }
    }
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && cart.length > 0 && !adminOpen) {
        handleCheckout()
      }
      if (e.key === 'Escape') {
        setCart([])
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [cart, adminOpen, handleCheckout])

  const updateDiscount = async (id: string, type: 'percentage' | 'flat' | null, value: number | null) => {
    if (window.electronAPI) {
      await window.electronAPI.updateDiscount(id, type, value)
      await fetchMenu()
    }
  }

  return (
    <div className="flex h-screen w-full bg-vintage-900 text-vintage-paper overflow-hidden font-sans">
      
      {/* LEFT PANEL - 65% */}
      <div className="w-[65%] flex flex-col h-full border-r border-vintage-gold/10 relative z-10">
        
        {/* Header */}
        <div className="flex justify-between items-center px-8 py-6 border-b border-vintage-gold/10 bg-vintage-800/30">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-vintage-gold vintage-title">DESIRE & FLAMES</h1>
            <p className="text-sm text-vintage-gold/80 mt-1 uppercase tracking-widest font-mono">Terminal Offline Node</p>
          </div>
          <div className="flex gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-vintage-paper/50" />
              <input 
                type="text" 
                placeholder="Search sequence..." 
                className="bg-vintage-900 border border-vintage-gold/20 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-vintage-green focus:ring-1 focus:ring-vintage-green transition-all text-vintage-paper placeholder-vintage-paper/30"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button 
              onClick={() => setAdminOpen(true)}
              className="p-2.5 rounded-lg bg-vintage-800 border border-vintage-gold/20 hover:border-vintage-red hover:text-vintage-red transition-all"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto px-8 py-4 hide-scrollbar">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => { setActiveCategory(cat); setSearch(''); }}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 border ${
                activeCategory === cat 
                ? 'bg-vintage-green/20 text-vintage-green border-vintage-green shadow-vintage-glow' 
                : 'bg-vintage-800 border-vintage-gold/10 text-vintage-paper/70 hover:text-vintage-paper hover:border-vintage-gold/40'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Item Grid */}
        <div className="flex-1 overflow-y-auto px-8 py-4 pb-20">
          <div className="grid grid-cols-3 gap-4">
            {filteredItems.map(item => {
              const hasDiscount = item.discount_type !== null && item.discount_value !== null && item.discount_value > 0;
              const finalPrice = calculateFinalPrice(item);
              
              return (
                <div 
                  key={item.id}
                  onClick={() => addToCart(item)}
                  className="glass-card rounded-xl p-4 cursor-pointer relative overflow-hidden group flex flex-col h-32 animate-slide-in"
                >
                  <div className="flex-1">
                    <h3 className="font-medium text-vintage-paper group-hover:text-vintage-green transition-colors line-clamp-2 leading-tight">{item.name}</h3>
                  </div>
                  <div className="flex items-end justify-between mt-2">
                    <div className="font-mono flex flex-col">
                      {hasDiscount && (
                        <span className="text-xs text-vintage-paper/50 line-through decoration-vintage-red">₹{item.price.toFixed(2)}</span>
                      )}
                      <span className={`text-lg font-bold ${hasDiscount ? 'text-vintage-red' : 'text-vintage-gold'}`}>
                        ₹{finalPrice.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* RIGHT PANEL - CART (35%) */}
      <div className="w-[35%] flex flex-col h-full bg-vintage-800/20 relative">
        <div className="px-6 py-6 border-b border-vintage-gold/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-5 h-5 text-vintage-green" />
            <h2 className="text-xl font-bold text-vintage-paper tracking-wide">CHECKOUT</h2>
          </div>
          <span className="bg-vintage-800 px-3 py-1 rounded-full text-xs font-mono text-vintage-paper/70 border border-vintage-gold/10">
            {cart.length} ITEMS
          </span>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-30 text-vintage-paper/70 font-mono text-sm">
              <ShoppingCart className="w-12 h-12 mb-4" />
              <span>SYSTEM IDLE</span>
              <span>AWAITING INPUT</span>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.cartId} className="flex items-center justify-between bg-vintage-800/40 border border-vintage-gold/10 rounded-lg p-3 animate-slide-in">
                <div className="flex-1 pr-4">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-vintage-green bg-vintage-green/20 px-2 py-0.5 rounded text-xs">
                      {item.quantity}x
                    </span>
                    <span className="font-medium text-sm text-vintage-paper line-clamp-1">{item.name}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-sm font-bold text-vintage-gold">
                    ₹{(item.finalPrice * item.quantity).toFixed(2)}
                  </span>
                  <button 
                    onClick={() => removeFromCart(item.id)}
                    className="text-vintage-paper/50 hover:text-vintage-red transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Totals & Action */}
        <div className="glass-panel p-6 mt-auto">
          <div className="space-y-2 mb-6 font-mono text-sm text-vintage-paper/70">
            <div className="flex justify-between">
              <span>SUBTOTAL</span>
              <span className="text-vintage-paper">₹{subtotal.toFixed(2)}</span>
            </div>
            {totalDiscount > 0 && (
              <div className="flex justify-between text-vintage-red">
                <span>DISCOUNT</span>
                <span>-₹{totalDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>GST (5%)</span>
              <span className="text-vintage-paper">₹{tax.toFixed(2)}</span>
            </div>
            <div className="divider border-t border-vintage-gold/20 my-3"></div>
            <div className="flex justify-between text-2xl font-bold text-vintage-paper vintage-title text-vintage-green">
              <span>TOTAL</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          </div>

          <button 
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className="w-full bg-vintage-gold text-vintage-900 py-4 rounded-xl font-bold tracking-[0.2em] text-lg hover:bg-vintage-green hover:text-white hover:shadow-vintage-glow transition-all duration-300 disabled:opacity-50 disabled:hover:bg-vintage-gold disabled:hover:text-vintage-900 disabled:hover:shadow-none flex justify-center items-center gap-3"
          >
            <Printer className="w-5 h-5" />
            EMIT TICKET
          </button>
          <div className="text-center mt-3 text-xs text-vintage-paper/50 font-mono">
            Press [ENTER] to emit, [ESC] to abort
          </div>
        </div>
      </div>

      {/* ADMIN PORTAL OVERLAY */}
      {adminOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-8">
          <div className="glass-panel w-full max-w-5xl h-full rounded-2xl flex flex-col border border-vintage-red/30 shadow-vintage-glow animate-slide-in">
            <div className="p-6 border-b border-vintage-gold/20 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-vintage-red vintage-title">SYSTEM OVERRIDE: DISCOUNTS</h2>
                <p className="text-vintage-paper/70 text-sm mt-1">Modify global pricing parameters in real-time.</p>
              </div>
              <button onClick={() => setAdminOpen(false)} className="text-vintage-paper/70 hover:text-vintage-paper p-2">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-2">
              {menuItems.map(item => (
                <div key={item.id} className="flex items-center justify-between bg-vintage-900/50 p-4 rounded-xl border border-vintage-gold/10 hover:border-vintage-gold/30 transition-colors">
                  <div className="w-1/3">
                    <h4 className="text-vintage-paper font-medium">{item.name}</h4>
                    <p className="text-xs text-vintage-paper/50">{item.category}</p>
                  </div>
                  <div className="font-mono text-vintage-gold font-bold w-24 text-right">
                    ₹{item.price.toFixed(2)}
                  </div>
                  
                  <div className="flex gap-4 w-1/2 justify-end">
                    {/* Discount Type Toggle */}
                    <div className="flex bg-vintage-800 rounded-lg p-1 border border-vintage-gold/20">
                      <button 
                        onClick={() => updateDiscount(item.id, 'percentage', item.discount_value)}
                        className={`px-3 py-1 rounded-md text-xs font-bold transition-colors flex items-center gap-1 ${item.discount_type === 'percentage' ? 'bg-vintage-red text-white shadow-vintage-glow' : 'text-vintage-paper/50 hover:text-vintage-paper/80'}`}
                      >
                        <Percent className="w-3 h-3" /> %
                      </button>
                      <button 
                        onClick={() => updateDiscount(item.id, 'flat', item.discount_value)}
                        className={`px-3 py-1 rounded-md text-xs font-bold transition-colors flex items-center gap-1 ${item.discount_type === 'flat' ? 'bg-vintage-green text-white shadow-vintage-glow' : 'text-vintage-paper/50 hover:text-vintage-paper/80'}`}
                      >
                        <Tag className="w-3 h-3" /> FLAT
                      </button>
                      <button 
                        onClick={() => updateDiscount(item.id, null, null)}
                        className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${item.discount_type === null ? 'bg-vintage-700 text-vintage-paper' : 'text-vintage-paper/50 hover:text-vintage-paper/80'}`}
                      >
                        OFF
                      </button>
                    </div>

                    <div className="relative">
                      <input 
                        type="number"
                        placeholder="Value"
                        disabled={item.discount_type === null}
                        value={item.discount_value || ''}
                        onChange={(e) => updateDiscount(item.id, item.discount_type, parseFloat(e.target.value) || 0)}
                        className="w-24 bg-vintage-900 border border-vintage-gold/20 rounded-lg px-3 py-1.5 text-sm font-mono text-vintage-paper focus:border-vintage-red focus:outline-none disabled:opacity-50"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
