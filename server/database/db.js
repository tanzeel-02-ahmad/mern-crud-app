import mongoose from "mongoose";

let cached = global._mongooseCache;
if (!cached) {
  cached = global._mongooseCache = { conn: null, promise: null };
}

const DEFAULT_CLUSTER_HOST = "crud-app.dfzzphu.mongodb.net";

const Connection = async (username, password) => {
  if (!username || !password) {
    throw new Error("Missing DB_USERNAME or DB_PASSWORD environment variables");
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    const clusterHost = process.env.DB_CLUSTER || DEFAULT_CLUSTER_HOST;
    const encodedPassword = encodeURIComponent(password);
    const URL = `mongodb+srv://${username}:${encodedPassword}@${clusterHost}/?retryWrites=true&w=majority`;

    cached.promise = mongoose
      .connect(URL, {
        serverSelectionTimeoutMS: 8000,
      })
      .then((mongooseInstance) => {
        console.log("Database connected successfully");
        return mongooseInstance;
      })
      .catch((error) => {
        cached.promise = null;
        console.error(
          "Error while connecting with the database:",
          error.message,
        );
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.conn = null;
    throw error;
  }

  return cached.conn;
};

export default Connection;
