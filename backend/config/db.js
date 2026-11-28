import mongoose from "mongoose";

const LOCAL_MONGO_URI = "mongodb://127.0.0.1:27017/muebleria_jota";

/**
 * Establece la conexión asíncrona con MongoDB mediante Mongoose.
 * Finaliza el proceso con código 1 si ocurre un fallo crítico.
 */
const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGO_URI?.trim();

    if (!mongoUri) {
      if (process.env.NODE_ENV === "production") {
        throw new Error("Falta la variable de entorno MONGO_URI en producción");
      }

      console.warn(
        "MONGO_URI no definida; usando instancia local por defecto."
      );
      mongoUri = LOCAL_MONGO_URI;
    }

    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Conectado: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error de conexión a MongoDB: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
