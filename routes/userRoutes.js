const express = require('express');
const userController = require('../controllers/userController');
const { verifyToken, requireRole } = require('../middlewares/authMiddleware');

const router = express.Router();

// Profil sendiri (Admin & Gamer)
router.get('/me', verifyToken, userController.getMyProfile);
router.put('/me', verifyToken, userController.updateMyProfile);

// CRUDS 1 Manajemen Users (Khusus Admin)
router.get('/', verifyToken, requireRole('ADMIN'), userController.getAllUsers);
router.get('/:id', verifyToken, requireRole('ADMIN'), userController.getUserById);
router.post('/', verifyToken, requireRole('ADMIN'), userController.createUser);
router.put('/:id', verifyToken, requireRole('ADMIN'), userController.updateUser);
router.delete('/:id', verifyToken, requireRole('ADMIN'), userController.deleteUser);

module.exports = router;