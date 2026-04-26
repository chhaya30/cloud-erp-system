import { Response } from 'express';
import { db } from '../config/firebase';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getAllEmployees = async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await db.collection('employees').get();
    const employees = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ employees });
  } catch (error) {
    console.error('Error getting employees:', error);
    res.status(500).json({ message: 'Error getting employees' });
  }
};

export const createEmployee = async (req: AuthRequest, res: Response) => {
  try {
    const employeeData = req.body;
    const docRef = await db.collection('employees').add({
      ...employeeData,
      createdAt: new Date().toISOString()
    });
    res.status(201).json({ id: docRef.id, message: 'Employee created successfully' });
  } catch (error) {
    console.error('Error creating employee:', error);
    res.status(500).json({ message: 'Error creating employee' });
  }
};

export const getEmployeeById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const doc = await db.collection('employees').doc(id).get();
    if (!doc.exists) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.json({ id: doc.id, ...doc.data() });
  } catch (error) {
    console.error('Error getting employee:', error);
    res.status(500).json({ message: 'Error getting employee' });
  }
};

export const updateEmployee = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    await db.collection('employees').doc(id).update(updateData);
    res.json({ message: 'Employee updated successfully' });
  } catch (error) {
    console.error('Error updating employee:', error);
    res.status(500).json({ message: 'Error updating employee' });
  }
};
