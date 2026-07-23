const { MongoClient } = require('mongodb');
require('dotenv').config();

const url = process.env.MONGO_URI;
const client = new MongoClient(url);

let db;

async function connectDB() {
    await client.connect();
    console.log("connected to the mongoDB");
    db = client.db("tourism");

    // Automatically seed default categories if the collection is empty
    const categoriesCollection = db.collection("categories");
    const count = await categoriesCollection.countDocuments();
    if (count === 0) {
        await categoriesCollection.insertMany([
            { name: "Beach", createdAt: new Date() },
            { name: "Hill Station", createdAt: new Date() },
            { name: "Temple", createdAt: new Date() },
            { name: "City", createdAt: new Date() }
        ]);
        console.log("Seeded default categories: Beach, Hill Station, Temple, City");
    }
}

function getDB() {
    return db;
}

module.exports = { connectDB, getDB };