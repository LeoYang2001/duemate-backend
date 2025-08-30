import express from 'express';
import { getAllUsers, createUser, getUserById, getUserByEmail, updateUser, deleteUser, deleteUserByEmail, getCourses, getAllAssignmentsFromCloud, getAllAssignmentsFromDB, getAssignmentDetail, updateAssignmentFinished } from '../controllers/userController.js';

const router = express.Router();

// User routes
router.get('/users', getAllUsers);
router.post('/users', createUser);
router.get('/users/:id', getUserById);
router.get('/users/email/:email', getUserByEmail);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.delete('/users/email/:email', deleteUserByEmail);

// Canvas API routes
router.get('/courses', getCourses);
router.post('/assignments/all', getAllAssignmentsFromCloud);
router.post('/assignments/db', getAllAssignmentsFromDB);
router.get('/assignments/detail', getAssignmentDetail);
router.put('/assignments/finished', updateAssignmentFinished);

export default router;
