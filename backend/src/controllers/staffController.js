import mongoose from 'mongoose';
import Staff from '../models/Staff.js';
import { AppError } from '../utils/AppError.js';
import { successResponse } from '../utils/apiResponse.js';
import { validateStaffPayload, validateStaffStatus } from '../utils/staffManagement.js';

function publicStaff(staff) {
  return {
    id: staff.id,
    name: staff.name,
    email: staff.email,
    role: staff.role,
    isActive: staff.isActive,
    createdAt: staff.createdAt,
  };
}

export async function listStaff(_req, res) {
  const staff = (await Staff.find().select('name email role isActive createdAt').sort({ createdAt: -1 }).lean())
    .map((member) => ({ ...member, id: member._id.toString() }));
  return successResponse(res, { staff }, 'Staff loaded');
}

export async function createStaff(req, res) {
  const payload = validateStaffPayload(req.body);
  try {
    const staff = await Staff.create(payload);
    return successResponse(res, { staff: publicStaff(staff) }, 'Staff account created', 201);
  } catch (error) {
    if (error.code === 11000) throw new AppError('A staff account with this email already exists', 409);
    throw error;
  }
}

export async function updateStaffStatus(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Staff account not found', 404);
  const isActive = validateStaffStatus(req.body);
  const staff = await Staff.findById(req.params.id);
  if (!staff) throw new AppError('Staff account not found', 404);
  if (staff.role === 'admin') throw new AppError('Administrator accounts cannot be changed here', 403);
  if (!isActive && staff.id === req.user.id) throw new AppError('You cannot deactivate your own account', 400);

  staff.isActive = isActive;
  staff.sessionVersion += 1;
  await staff.save();
  return successResponse(res, { staff: publicStaff(staff) }, 'Staff status updated');
}
