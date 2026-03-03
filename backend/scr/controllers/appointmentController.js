import { connectDB } from '../cofig/database.js';

export const addapp = async (req, res) => {
  const { centreId, deviceId, serviceId, appointmentDate, appointmentTime, notes } = req.body;
  
  if (!centreId || !deviceId || !serviceId || !appointmentDate || !appointmentTime) {
    return res.status(400).json({ success: false, message: 'Please fill all required fields' });
  }
  
  const connection = await connectDB();
  const userId = req.user.id;
  
  const query = 'INSERT INTO appointments (userId, centreId, deviceId, serviceId, appointmentDate, appointmentTime, status) VALUES (?, ?, ?, ?, ?, ?, ?)';
  const result = await connection.execute(query, [userId, centreId, deviceId, serviceId, appointmentDate, appointmentTime, 'pending']);
  
  res.status(201).json({ 
    success: true, 
    message: 'Appointment booked successfully',
    id: result[0].insertId,
    userId,
    centreId,
    deviceId,
    serviceId,
    appointmentDate,
    appointmentTime,
    status: 'pending'
  });
  await connection.end();
};

export const updateapp = async (req, res) => {
  const { id } = req.params;
  const { centreId, deviceId, serviceId, appointmentDate, appointmentTime, status, notes } = req.body;
  const connection = await connectDB();
  
  const query = 'UPDATE appointments SET centreId=?, deviceId=?, serviceId=?, appointmentDate=?, appointmentTime=?, status=?, notes=? WHERE id=?';
  await connection.execute(query, [centreId, deviceId, serviceId, appointmentDate, appointmentTime, status, notes, id]);
  
  res.status(200).json({ success: true, message: 'Appointment updated successfully' });
  await connection.end();
};

export const getallapp = async (req, res) => {
  const connection = await connectDB();
  const userId = req.user.id;
  
  const query = 'SELECT * FROM appointments WHERE userId = ? ORDER BY appointmentDate DESC, appointmentTime DESC';
  const [result] = await connection.execute(query, [userId]);
  
  res.status(200).json(result);
  await connection.end();
};

export const getappbyId = async (req, res) => {
  const { id } = req.params;
  const connection = await connectDB();
  const query = 'SELECT * FROM appointments WHERE id = ?';
  const [result] = await connection.execute(query, [id]);
  
  if (result.length === 0) {
    return res.status(404).json({ success: false, message: 'Appointment not found' });
  }
  
  res.status(200).json(result[0]);
  await connection.end();
};

export const deleteappbyId = async (req, res) => {
  const { id } = req.params;
  const connection = await connectDB();
  const query = 'DELETE FROM appointments WHERE id = ?';
  await connection.execute(query, [id]);
  res.status(200).json({ success: true, message: 'Appointment deleted successfully' });
  await connection.end();
};

export const updateStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const connection = await connectDB();
  
  const query = 'UPDATE appointments SET status = ? WHERE id = ?';
  await connection.execute(query, [status, id]);
  
  res.status(200).json({ success: true, message: 'Status updated successfully' });
  await connection.end();
};
