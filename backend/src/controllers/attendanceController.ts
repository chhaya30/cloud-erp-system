import { Response } from 'express';
import { db } from '../config/firebase';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getAttendance = async (req: AuthRequest, res: Response) => {
  try {
    const { employeeId } = req.params;
    const snapshot = await db.collection('attendance')
      .where('employeeId', '==', employeeId)
      .orderBy('timestamp', 'desc')
      .get();
    
    const attendance = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ attendance });
  } catch (error) {
    console.error('Error getting attendance:', error);
    res.status(500).json({ message: 'Error getting attendance' });
  }
};

export const checkIn = async (req: AuthRequest, res: Response) => {
  try {
    const { employeeId } = req.body;
    const today = new Date().toISOString().split('T')[0];

    // Check if already checked in today
    const existing = await db.collection('attendance')
      .where('employeeId', '==', employeeId)
      .where('date', '==', today)
      .get();

    if (!existing.empty) {
      return res.status(400).json({ message: 'Already checked in today' });
    }

    const docRef = await db.collection('attendance').add({
      employeeId,
      date: today,
      checkIn: new Date().toISOString(),
      status: 'Present',
      timestamp: new Date().toISOString()
    });

    res.status(201).json({ id: docRef.id, message: 'Checked in successfully' });
  } catch (error) {
    console.error('Error checking in:', error);
    res.status(500).json({ message: 'Error checking in' });
  }
};

export const checkOut = async (req: AuthRequest, res: Response) => {
  try {
    const { employeeId } = req.body;
    const today = new Date().toISOString().split('T')[0];

    const snapshot = await db.collection('attendance')
      .where('employeeId', '==', employeeId)
      .where('date', '==', today)
      .get();

    if (snapshot.empty) {
      return res.status(400).json({ message: 'No check-in record found for today' });
    }

    const docId = snapshot.docs[0].id;
    await db.collection('attendance').doc(docId).update({
      checkOut: new Date().toISOString()
    });

    res.json({ message: 'Checked out successfully' });
  } catch (error) {
    console.error('Error checking out:', error);
    res.status(500).json({ message: 'Error checking out' });
  }
};
