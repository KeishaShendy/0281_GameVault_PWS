const express = require('express');
const journalController = require('../controllers/journalController');
const { verifyToken, requireRole } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', verifyToken, journalController.getAllJournals);
router.get('/:id', verifyToken, journalController.getJournalById);
router.post('/', verifyToken, requireRole('GAMER'), journalController.createJournal);

module.exports = router;