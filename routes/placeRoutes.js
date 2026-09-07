const express = require('express');
const router = express.Router();

const {
    addPlace,
    getAllPlaces,
    searchPlaces,
    getPlacesByState,
    getPlaceById,
    updatePlace,
    deletePlace,
    getAllPlacesPaginated
} = require('../controllers/placeController');


const { requireAuth, requireAdmin } = require('../middleware/auth');
const { validateBody, createPlaceSchema, updatePlaceSchema } = require('../middleware/validate');

router.get('/search', searchPlaces);
router.get('/state/:state', getPlacesByState);
router.get('/all', getAllPlacesPaginated);
router.get('/', getAllPlaces);
router.get('/:id', getPlaceById);

router.post('/', requireAuth, requireAdmin, validateBody(createPlaceSchema), addPlace);
router.put('/:id', requireAuth, requireAdmin, validateBody(updatePlaceSchema), updatePlace);
router.delete('/:id', requireAuth, requireAdmin, deletePlace);

module.exports = router;