import mongoose from "mongoose";

let cached = global._mongooseCache;
if (!cached) {
  cached = global._mongooseCache = { conn: null, promise: null };
}

const Connection = async (username, password) => {
  if (!username || !password) {
    throw new Error("Missing DB_USERNAME or DB_PASSWORD environment variables");
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    const encodedPassword = encodeURIComponent(password);
    const URL = `mongodb+srv://${username}:${encodedPassword}@crud-app.dfzzphu.mongodb.net/?retryWrites=true&w=majority`;

    cached.promise = mongoose
      .connect(URL, {
        serverSelectionTimeoutMS: 8000,
      })
      .then((mongooseInstance) => {
        console.log("Database connected successfully");
        return mongooseInstance;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    console.log("Error while connecting with the database", error.message);
    throw error;
  }

  return cached.conn;
};

export default Connection;
