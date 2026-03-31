"use client"
import brand from "../brand.config"
import { createContext, useContext, useState, useEffect, ReactNode } from "react"

const PUBLISHABLE_KEY = brand.publishableKey
const BASE_URL = brand.apiBase
const REGION_ID = brand.regionId

export interface CartItem {
  id: string
  title: string
  quantity: number
  unit_price: number
  variant_id: string
}

export interface Cart {
  id: string
  items: CartItem[]
  total: number
  subtotal: number
}

interface CartContextType {
  cart: Cart | null
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  addItem: (variantId: string) => Promise<void>
  removeItem: (lineItemId: string) => Promise<void>
  updateItem: (lineItemId: string, quantity: number) => Promise<void>
  clearCart: () => void
  isLoading: boolean
}

const CartContext = createContext<CartContextType>({
  cart: null,
  cartOpen: false,
  setCartOpen: () => {},
  addItem: async () => {},
  removeItem: async () => {},
  updateItem: async () => {},
  clearCart: () => {},
  isLoading: false,
})

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const headers = {
    "Content-Type": "application/json",
    "x-publishable-api-key": PUBLISHABLE_KEY,
  }

  async function createCart(): Promise<Cart> {
    const res = await fetch(`${BASE_URL}/store/carts`, {
      method: "POST",
      headers,
      body: JSON.stringify({ region_id: REGION_ID }),
    })
    const data = await res.json()
    localStorage.setItem("cart_id", data.cart.id)
    setCart(data.cart)
    return data.cart
  }

  async function loadCart() {
    const cartId = localStorage.getItem("cart_id")
    if (!cartId) return
    try {
      const res = await fetch(`${BASE_URL}/store/carts/${cartId}`, { headers })
      const data = await res.json()
      if (data.cart) setCart(data.cart)
    } catch (e) {
      console.error("Load cart error:", e)
    }
  }

  async function addItem(variantId: string) {
    setIsLoading(true)
    try {
      let currentCart = cart
      if (!currentCart) {
        currentCart = await createCart()
      }
      const res = await fetch(`${BASE_URL}/store/carts/${currentCart.id}/line-items`, {
        method: "POST",
        headers,
        body: JSON.stringify({ variant_id: variantId, quantity: 1 }),
      })
      const data = await res.json()
      if (data.cart) {
        setCart(data.cart)
      } else {
        console.error("Add to cart error:", JSON.stringify(data))
      }
    } finally {
      setIsLoading(false)
    }
  }

  async function clearCart() {
    setCart(null)
    localStorage.removeItem("cart_id")
  }

  async function removeItem(lineItemId: string) {
    if (!cart) return
    setIsLoading(true)
    try {
      const res = await fetch(`${BASE_URL}/store/carts/${cart.id}/line-items/${lineItemId}`, {
        method: "DELETE",
        headers,
      })
      const data = await res.json()
      if (data.parent) setCart(data.parent)
      else if (data.cart) setCart(data.cart)
      else await loadCart()
    } finally {
      setIsLoading(false)
    }
  }

  async function updateItem(lineItemId: string, quantity: number) {
    if (!cart) return
    if (quantity <= 0) {
      return removeItem(lineItemId)
    }
    setIsLoading(true)
    try {
      const res = await fetch(`${BASE_URL}/store/carts/${cart.id}/line-items/${lineItemId}`, {
        method: "POST",
        headers,
        body: JSON.stringify({ quantity }),
      })
      const data = await res.json()
      if (data.cart) setCart(data.cart)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { loadCart() }, [])

  return (
    <CartContext.Provider value={{ cart, cartOpen, setCartOpen, addItem, removeItem, updateItem, clearCart, isLoading }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
