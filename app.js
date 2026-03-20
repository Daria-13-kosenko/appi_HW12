import express from 'express'
import { ObjectId } from 'mongodb'
import dotenv from 'dotenv'
import connectDB from './db/index.js'

dotenv.config()

const app = express()

const host = process.env.HOST || 'http://127.0.0.1'
const port = process.env.PORT || 3333

app.use(express.json())

async function startServer() {
  try {
    const db = await connectDB()
    const productsCollection = db.collection('products')

    app.post('/products', async (req, res) => {
      try {
        const { name, price, description } = req.body

        if (!name || price === undefined || !description) {
          return res.status(400).json({
            message: 'Name, price and description are required',
          })
        }

        const newProduct = {
          name,
          price,
          description,
        }

        const result = await productsCollection.insertOne(newProduct)

        res.status(201).json({
          message: 'Product created!',
          product: {
            _id: result.insertedId,
            ...newProduct,
          },
        })
      } catch (error) {
        res.status(500).json({
          message: 'Server error',
          error: error.message,
        })
      }
    })

    app.get('/products', async (req, res) => {
      try {
        const products = await productsCollection.find().toArray()

        res.status(200).json(products)
      } catch (error) {
        res.status(500).json({
          message: 'Server error',
          error: error.message,
        })
      }
    })

    app.get('/products/:id', async (req, res) => {
      try {
        const { id } = req.params

        if (!ObjectId.isValid(id)) {
          return res.status(400).json({
            message: 'Invalid product id',
          })
        }

        const product = await productsCollection.findOne({
          _id: new ObjectId(id),
        })

        if (!product) {
          return res.status(404).json({
            message: 'Product not found',
          })
        }

        res.status(200).json(product)
      } catch (error) {
        res.status(500).json({
          message: 'Server error',
          error: error.message,
        })
      }
    })

    app.put('/products/:id', async (req, res) => {
      try {
        const { id } = req.params
        const { name, price, description } = req.body

        if (!ObjectId.isValid(id)) {
          return res.status(400).json({
            message: 'Invalid product id',
          })
        }

        if (!name || price === undefined || !description) {
          return res.status(400).json({
            message: 'Name, price and description are required',
          })
        }

        const result = await productsCollection.updateOne(
          { _id: new ObjectId(id) },
          {
            $set: {
              name,
              price,
              description,
            },
          },
        )

        if (result.matchedCount === 0) {
          return res.status(404).json({
            message: 'Product not found',
          })
        }

        const updatedProduct = await productsCollection.findOne({
          _id: new ObjectId(id),
        })

        res.status(200).json({
          message: 'Product updated!',
          product: updatedProduct,
        })
      } catch (error) {
        res.status(500).json({
          message: 'Server error',
          error: error.message,
        })
      }
    })

    app.delete('/products/:id', async (req, res) => {
      try {
        const { id } = req.params

        if (!ObjectId.isValid(id)) {
          return res.status(400).json({
            message: 'Invalid product id',
          })
        }

        const result = await productsCollection.deleteOne({
          _id: new ObjectId(id),
        })

        if (result.deletedCount === 0) {
          return res.status(404).json({
            message: 'Product not found',
          })
        }

        res.status(200).json({
          message: 'Product deleted',
        })
      } catch (error) {
        res.status(500).json({
          message: 'Server error',
          error: error.message,
        })
      }
    })

    app.listen(port, () => {
      console.log(`Server is running at ${host}:${port}`)
    })
  } catch (error) {
    console.error('Failed to start server:', error.message)
  }
}

startServer()
