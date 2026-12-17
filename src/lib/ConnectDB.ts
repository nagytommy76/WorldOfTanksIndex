import mongoose from 'mongoose'

// Reuse one connection per server instance. In dev (hot reload) and on serverless
// hosts this module can be evaluated many times, so the promise lives on globalThis.
const globalForMongoose = globalThis as typeof globalThis & {
   _mongoosePromise?: Promise<typeof mongoose>
}

export default async function dbConnect() {
   const MONGODB_URI = process.env.MONGODB_URI
   if (process.env.NODE_ENV === 'test') return
   try {
      if (!MONGODB_URI) {
         throw new Error('Please define the MONGODB_URI environment variable')
      }
      if (mongoose.connection.readyState === 1) return mongoose.connection

      globalForMongoose._mongoosePromise ??= mongoose.connect(MONGODB_URI, {
         bufferCommands: false,
         serverSelectionTimeoutMS: 10000,
      })
      const { connection } = await globalForMongoose._mongoosePromise
      return connection
   } catch (error) {
      // Let the next request retry instead of reusing a rejected promise
      globalForMongoose._mongoosePromise = undefined
      console.error(error)
      return Promise.reject(error)
   }
}
