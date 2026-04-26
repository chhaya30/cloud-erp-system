import { Response } from 'express';
import { db } from '../config/firebase';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getAllLeaves = async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await db.collection('leaves').get();
    const leaves = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ leaves });
  } catch (error) {
    console.error('Error getting leaves:', error);
    res.status(500).json({ message: 'Error getting leaves' });
  }
};

export const applyLeave = async (req: AuthRequest, res: Response) => {
  try {
    const { employeeId, startDate, endDate, type, reason } = req.body;

    // Conflict detection
    const existingLeaves = await db.collection('leaves')
      .where('employeeId', '==', employeeId)
      .where('status', 'in', ['approved', 'pending'])
      .get();

    const hasConflict = existingLeaves.docs.some(doc => {
      const leaf = doc.data();
      return (startDate >= leaf.startDate && startDate <= leaf.endDate) ||
             (endDate >= leaf.startDate && endDate <= leaf.endDate);
    });

    if (hasConflict) {
      return res.status(400).json({ message: 'Conflict detected: You already have a leave request for these dates' });
    }

    const docRef = await db.collection('leaves').add({
      employeeId,
      startDate,
      endDate,
      type,
      reason,
      status: 'pending',
      appliedAt: new Date().toISOString()
    });

    // Burnout detection logic (Simulated)
    const recentLeaves = existingLeaves.docs.filter(doc => {
      const leaf = doc.data();
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
      return new Date(leaf.appliedAt) > threeMonthsAgo;
    });

    if (recentLeaves.length > 5) {
      // Flag for burnout
      await db.collection('alerts').add({
        employeeId,
        type: 'burnout',
        message: 'High frequency of leave requests detected in the last 3 months.',
        timestamp: new Date().toISOString()
      });
    }

    res.status(201).json({ id: docRef.id, message: 'Leave request submitted' });
  } catch (error) {
    console.error('Error applying for leave:', error);
    res.status(500).json({ message: 'Error applying for leave' });
  }
};

export const approveLeave = async (req: AuthRequest, res: Response) => {
  try {
    const { id, status } = req.body; // status: approved or rejected
    await db.collection('leaves').doc(id).update({ 
      status,
      updatedAt: new Date().toISOString(),
      updatedBy: req.user.uid
    });
    res.json({ message: `Leave ${status} successfully` });
  } catch (error) {
    console.error('Error updating leave status:', error);
    res.status(500).json({ message: 'Error updating leave status' });
  }
};
