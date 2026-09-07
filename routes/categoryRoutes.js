const express = require('express');
const router = express.Router();

const {
    getCategories,
    addCategory
} = require('../controllers/categoryController');

const { requireAuth, requireAdmin } = require('../middleware/auth');
const { validateBody, createCategorySchema } = require('../middleware/validate');

router.get('/', getCategories);
router.post('/', requireAuth, requireAdmin, validateBody(createCategorySchema), addCategory);

module.exports = router;
