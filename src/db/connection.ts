import mongoose from "mongoose";
import { Payment } from "../models/payment.model";
import ProjectRequest from "../models/request.model";
import { User } from "../models/user.model";

async function removeStoredPhoneNumbers() {
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("MongoDB connection is not initialized");
  }

  const collectionNames = new Set(
    (await db.listCollections({}, { nameOnly: true }).toArray()).map(
      ({ name }) => name,
    ),
  );

  if (collectionNames.has(User.collection.name)) {
    const users = db.collection(User.collection.name);
    await users.updateMany({ phone: { $exists: true } }, { $unset: { phone: "" } });

    const phoneIndex = (await users.indexes()).find(
      ({ key }) => key.phone !== undefined,
    );
    if (phoneIndex?.name) {
      await users.dropIndex(phoneIndex.name);
    }
  }

  if (collectionNames.has(ProjectRequest.collection.name)) {
    await db
      .collection(ProjectRequest.collection.name)
      .updateMany({ phone: { $exists: true } }, { $unset: { phone: "" } });
  }

  if (collectionNames.has(Payment.collection.name)) {
    await db.collection(Payment.collection.name).updateMany(
      {
        $or: [
          { "rawResponse.customer.phone_number": { $exists: true } },
          { "rawResponse.data.customer.phone_number": { $exists: true } },
        ],
      },
      {
        $unset: {
          "rawResponse.customer.phone_number": "",
          "rawResponse.data.customer.phone_number": "",
        },
      },
    );
  }
}

export const connectDB = async () => {
  try {
    const mongoURI =
      process.env.NODE_ENV === "production"
        ? process.env.PROD_MONGO_URI
        : process.env.DEV_MONGO_URI;

    if (!mongoURI) {
      throw new Error("MongoDB URI is missing");
    }

    await mongoose.connect(mongoURI, {
      dbName:
        process.env.NODE_ENV === "production" ? "script-selling-db" : "script-selling-db-dev",
    });
    await removeStoredPhoneNumbers();

    console.log("Database connected");
    console.log("Database:", mongoose.connection.name);
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};
