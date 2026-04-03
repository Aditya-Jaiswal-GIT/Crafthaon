import { Request, Response, NextFunction } from 'express';
import * as departmentsService from './departments.service';
import { sendSuccess, sendError } from '../../utils/response';

export async function listDepartments(req: Request, res: Response, next: NextFunction) {
  try {
    const { schoolId } = req.user!;
    const departments = await departmentsService.getAllDepartments(schoolId);
    return sendSuccess(res, departments);
  } catch (err) { next(err); }
}

export async function getDepartment(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { schoolId } = req.user!;
    const department = await departmentsService.getDepartmentById(id, schoolId);
    if (!department) return sendError(res, 'DEPARTMENT_NOT_FOUND', 'Department not found', 404);
    return sendSuccess(res, department);
  } catch (err) { next(err); }
}

export async function createDepartment(req: Request, res: Response, next: NextFunction) {
  try {
    const { schoolId } = req.user!;
    const department = await departmentsService.createDepartment(schoolId, req.body);
    return sendSuccess(res, department, 201);
  } catch (err) { next(err); }
}

export async function updateDepartment(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { schoolId } = req.user!;
    await departmentsService.updateDepartment(id, schoolId, req.body);
    return sendSuccess(res, { message: 'Department updated successfully' });
  } catch (err) { next(err); }
}

export async function deleteDepartment(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { schoolId } = req.user!;
    await departmentsService.deleteDepartment(id, schoolId);
    return sendSuccess(res, { message: 'Department deleted successfully' });
  } catch (err) { next(err); }
}
