const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  createUser,
  deleteUser,
  updateUser,
  getAgentSuggestions
} = require('../controllers/userController');

const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/', verifyToken, authorizeRoles('superadmin'), getAllUsers);
router.post('/', verifyToken, authorizeRoles('superadmin'), createUser);
router.put('/:id', verifyToken, authorizeRoles('superadmin'), updateUser);
router.delete('/:id', verifyToken, authorizeRoles('superadmin'), deleteUser);

// Fetch agents by name to search
router.get('/agents', verifyToken, getAgentSuggestions);

module.exports = router;
