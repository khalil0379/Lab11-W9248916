
import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  items: []
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,

  reducers: {
    // Add Product to Cart
    addToCart: (state, action) => {
      const product = action.payload

      const existingProduct = state.items.find(
        item => item.id === product.id
      )

      if (existingProduct) {
        existingProduct.quantity += 1
      } else {
        state.items.push({
          ...product,
          quantity: 1
        })
      }
    },

    // Remove Product from Cart
    removeFromCart: (state, action) => {
      state.items = state.items.filter(
        item => item.id !== action.payload
      )
    },

    // Clear Entire Cart
    clearCart: (state) => {
      state.items = []
    }
  }
})

// Export Actions
export const {
  addToCart,
  removeFromCart,
  clearCart
} = cartSlice.actions

// Export Reducer
export default cartSlice.reducer
