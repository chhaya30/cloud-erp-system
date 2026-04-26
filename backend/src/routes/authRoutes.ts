import { Router } from 'express';

const router = Router();

// Placeholder routes
router.post('/login', (req, res) => res.json({ message: 'Login placeholder' }));
router.post('/signup', (req, res) => res.json({ message: 'Signup placeholder' }));

export default router;
