const { getCategoriesCollection } = require('../models/Category');

function escapeRegex(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 1. Get all category names
async function getCategories(request, response) {
    try {
        const categories = getCategoriesCollection();
        const data = await categories.find().toArray();
        const names = data.map(c => c.name);
        response.send(names);
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 2. Add a new category
async function addCategory(request, response) {
    try {
        const categories = getCategoriesCollection();
        const { name } = request.body;

        if (!name) {
            return response.status(400).send({ message: "Category name is required" });
        }

        const trimmedName = name.trim();
        if (trimmedName === "") {
            return response.status(400).send({ message: "Category name cannot be empty" });
        }

        // Case-insensitive check to avoid duplicates with escaped regex
        const safeName = escapeRegex(trimmedName.slice(0, 50));
        const existing = await categories.findOne({
            name: { $regex: `^${safeName}$`, $options: "i" }
        });

        if (existing) {
            return response.status(400).send({ message: "Category already exists" });
        }

        await categories.insertOne({
            name: trimmedName,
            createdAt: new Date()
        });

        response.status(201).send({ message: "Category Added Successfully" });
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

module.exports = {
    getCategories,
    addCategory
};
