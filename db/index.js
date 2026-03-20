import MongoClient from 'mongodb'
import dotenv from 'dotenv'

dotenv.config()

const client = new MongoClient(process.env.MONGO_URL)

async function connectDB() {
  try {
    await client.connect()
    console.log('MongoDB connected successsfully')
    return client.db()
  } catch (error) {
    console.error('MongoDB connection error:', error)
  }
}

export default connectDB
