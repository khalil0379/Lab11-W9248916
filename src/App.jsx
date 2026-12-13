
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import {
  useReactTable,
  getCoreRowModel,
  flexRender
} from '@tanstack/react-table'

import {
  addToCart,
  removeFromCart,
  clearCart
} from './features/cartSlice'

import './App.css'

function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  const dispatch = useDispatch()
  const cartItems = useSelector(state => state.cart.items)

  // Fetch Products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          'http://localhost:3000/products'
        )

        if (!response.ok) {
          throw new Error('Failed to fetch products')
        }

        const data = await response.json()
        setProducts(data)

      } catch (err) {
        console.error('FETCH ERROR:', err)
        setError(err.message)

      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  // Search and Category Filter
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesCategory =
      category === 'All' || product.category === category

    return matchesSearch && matchesCategory
  })

  // Table Columns
  const columns = [
    {
      accessorKey: 'id',
      header: 'Product ID'
    },
    {
      accessorKey: 'name',
      header: 'Product Name'
    },
    {
      accessorKey: 'category',
      header: 'Category'
    },
    {
      accessorKey: 'price',
      header: 'Price (Rs.)'
    },
    {
      id: 'action',
      header: 'Action',
      cell: ({ row }) => (
        <button
          type="button"
          onClick={() => {
            console.log('ADD TO CART CLICKED:', row.original)
            dispatch(addToCart(row.original))
          }}
        >
          Add to Cart
        </button>
      )
    }
  ]

  // Create Table
  const table = useReactTable({
    data: filteredProducts,
    columns,
    getCoreRowModel: getCoreRowModel()
  })

  // Cart Calculations
  const totalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  )

  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  // Remove Product
  const handleRemove = (id) => {
    console.log('REMOVE PRODUCT:', id)
    dispatch(removeFromCart(id))
  }

  // Clear Cart
  const handleClearCart = () => {
    console.log('CLEAR CART CLICKED')
    dispatch(clearCart())
  }

  return (
    <div className="container">

      <h1>Product Catalog</h1>
      <p>Web Engineering Lab 11</p>

      {/* Search and Filters */}
      <div className="filters">

        <input
          type="text"
          placeholder="Search products by name..."
          value={search}
          onChange={(e) => {
            console.log('SEARCH EVENT:', e.target.value)
            setSearch(e.target.value)
          }}
        />

        <select
          value={category}
          onChange={(e) => {
            console.log('CATEGORY EVENT:', e.target.value)
            setCategory(e.target.value)
          }}
        >
          <option value="All">All Categories</option>
          <option value="Electronics">Electronics</option>
          <option value="Clothing">Clothing</option>
          <option value="Accessories">Accessories</option>
        </select>

        <button
          type="button"
          onClick={() => {
            console.log('CLEAR FILTERS CLICKED')
            setSearch('')
            setCategory('All')
          }}
        >
          Clear Filters
        </button>

      </div>

      {/* Loading */}
      {loading && <h3>Loading products...</h3>}

      {/* Error */}
      {error && (
        <h3 className="error">
          Error: {error}
        </h3>
      )}

      {/* Product Catalog */}
      {!loading && !error && (
        <>
          <p>
            Showing {filteredProducts.length} of {products.length} products
          </p>

          {table.getRowModel().rows.length > 0 ? (

            <table>
              <thead>
                {table.getHeaderGroups().map(headerGroup => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map(header => (
                      <th key={header.id}>
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>

              <tbody>
                {table.getRowModel().rows.map(row => (
                  <tr key={row.id}>
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>

          ) : (
            <h3 className="no-products">
              No products found
            </h3>
          )}
        </>
      )}

      {/* Shopping Cart */}
      <div className="cart-section">

        <h2>Shopping Cart</h2>

        <h3>Total Items: {totalQuantity}</h3>

        {cartItems.length === 0 ? (

          <p>Your cart is empty.</p>

        ) : (

          <>
            <table>
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Subtotal</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {cartItems.map(item => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td>Rs. {item.price}</td>
                    <td>{item.quantity}</td>
                    <td>
                      Rs. {item.price * item.quantity}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleRemove(item.id)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3>Total Price: Rs. {totalPrice}</h3>

            <button
              type="button"
              onClick={handleClearCart}
            >
              Clear Cart
            </button>
          </>

        )}

      </div>

    </div>
  )
}

export default App
