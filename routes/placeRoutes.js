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


router.get('/search', searchPlaces);
router.get('/state/:state', getPlacesByState);
router.get('/all', getAllPlacesPaginated);

router.post('/', addPlace);
router.get('/', getAllPlaces);
router.get('/:id', getPlaceById);
router.put('/:id', updatePlace);
router.delete('/:id', deletePlace);

module.exports = router;