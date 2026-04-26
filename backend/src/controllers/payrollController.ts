import { Response } from 'express';
import { db } from '../config/firebase';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getPayrollHistory = async (req: AuthRequest, res: Response) => {
  try {
    const { employeeId } = req.params;
    const snapshot = await db.collection('payroll')
      .where('employeeId', '==', employeeId)
      .orderBy('month', 'desc')
      .get();
    
    const payroll = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ payroll });
  } catch (error) {
    console.error('Error getting payroll:', error);
    res.status(500).json({ message: 'Error getting payroll' });
  }
};

export const generatePayroll = async (req: AuthRequest, res: Response) => {
  try {
    const { employeeId, month, baseSalary } = req.body;

    // Get unpaid leaves for the month
    const startOfMonth = new Date(month);
    const endOfMonth = new Date(startOfMonth.getFullYear(), startOfMonth.getMonth() + 1, 0);

    const leavesSnapshot = await db.collection('leaves')
      .where('employeeId', '==', employeeId)
      .where('status', '==', 'approved')
      .where('startDate', '>=', startOfMonth.toISOString().split('T')[0])
      .where('startDate', '<=', endOfMonth.toISOString().split('T')[0])
      .get();

    let unpaidDays = 0;
    leavesSnapshot.docs.forEach(doc => {
      const leaf = doc.data();
      if (leaf.type === 'unpaid') {
        const start = new Date(leaf.startDate);
        const end = new Date(leaf.endDate);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        unpaidDays += diffDays;
      }
    });

    const dailyRate = baseSalary / 30; // Assuming 30 days month for simplicity
    const deductions = unpaidDays * dailyRate;
    const netSalary = baseSalary - deductions;

    const docRef = await db.collection('payroll').add({
      employeeId,
      month,
      baseSalary,
      deductions,
      netSalary,
      unpaidDays,
      generatedAt: new Date().toISOString()
    });

    res.status(201).json({ id: docRef.id, message: 'Payroll generated successfully', netSalary });
  } catch (error) {
    console.error('Error generating payroll:', error);
    res.status(500).json({ message: 'Error generating payroll' });
  }
};
