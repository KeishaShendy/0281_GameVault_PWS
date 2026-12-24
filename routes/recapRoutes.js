const express = require('express');
const recapController = require('../controllers/recapController');
const { verifyToken, requireRole } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', verifyToken, requireRole('GAMER'), recapController.getAllRecaps);
router.get(
  '/:filename',
  verifyToken,
  requireRole('GAMER'),
  recapController.getRecapByName
);
router.post('/', verifyToken, requireRole('GAMER'), recapController.createRecap);
router.put(
  '/:filename',
  verifyToken,
  requireRole('GAMER'),
  recapController.updateRecap
);
router.delete(
  '/:filename',
  verifyToken,
  requireRole('GAMER'),
  recapController.deleteRecap
);

module.exports = router;