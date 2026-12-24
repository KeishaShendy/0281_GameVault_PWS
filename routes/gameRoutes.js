const express = require('express');
const gameController = require('../controllers/gameController');
const { verifyToken, requireRole } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', verifyToken, gameController.getAllGames);
router.get('/:id', verifyToken, gameController.getGameById);
router.post('/', verifyToken, requireRole('ADMIN'), gameController.createGame);

module.exports = router;