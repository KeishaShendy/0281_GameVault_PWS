const express = require('express');
const recapController = require('../controllers/recapController');
const { verifyToken, requireRole } = require('../middlewares/authMiddleware');

const router = express.Router();

// CRUDS 5 khusus peran GAMER (isolasi per journals_user_<user_id>/)
router.get('/', verifyToken, requireRole('GAMER'), recapController.getAllRecaps);
router.get(
  '/:filename',
  verifyToken,
  requireRole('GAMER'),
  recapController.getRecapByName
);
router.post('/', verifyToken, requireRole('GAMER'), recapController.createRecap);

module.exports = router;