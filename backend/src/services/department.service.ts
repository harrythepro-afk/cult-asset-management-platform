import { DepartmentRepository } from '../repositories/department.repository';
import { AuditLogService } from './auditLog.service';
import { ApiError } from '../utils/apiError';
import { AuditAction } from '@prisma/client';

export class DepartmentService {
  private departmentRepository = new DepartmentRepository();
  private auditLogService = new AuditLogService();

  async getDepartmentById(id: string) {
    const department = await this.departmentRepository.findById(id);
    if (!department) {
      throw ApiError.notFound('Department not found');
    }
    return department;
  }

  async getDepartments(params: {
    skip: number;
    take: number;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
  }) {
    const data = await this.departmentRepository.findMany(params);
    const total = await this.departmentRepository.count(params);
    return { data, total };
  }

  async createDepartment(data: any, operatorId: string) {
    const existing = await this.departmentRepository.findByName(data.name);
    if (existing) {
      throw ApiError.conflict('Department with this name already exists');
    }

    const department = await this.departmentRepository.create({
      name: data.name,
      description: data.description || null,
      managerId: data.managerId || null,
    });

    await this.auditLogService.log({
      userId: operatorId,
      action: AuditAction.CREATE,
      entity: 'Department',
      entityId: department.id,
      newValues: department,
    });

    return department;
  }

  async updateDepartment(id: string, data: any, operatorId: string) {
    const existingDept = await this.departmentRepository.findById(id);
    if (!existingDept) {
      throw ApiError.notFound('Department not found');
    }

    if (data.name && data.name !== existingDept.name) {
      const nameTaken = await this.departmentRepository.findByName(data.name);
      if (nameTaken) {
        throw ApiError.conflict('Department with this name already exists');
      }
    }

    const department = await this.departmentRepository.update(id, {
      name: data.name,
      description: data.description !== undefined ? data.description : undefined,
      managerId: data.managerId !== undefined ? data.managerId : undefined,
      isActive: data.isActive !== undefined ? data.isActive : undefined,
    });

    await this.auditLogService.log({
      userId: operatorId,
      action: AuditAction.UPDATE,
      entity: 'Department',
      entityId: id,
      oldValues: existingDept,
      newValues: department,
    });

    return department;
  }

  async deleteDepartment(id: string, operatorId: string) {
    const department = await this.departmentRepository.findById(id);
    if (!department) {
      throw ApiError.notFound('Department not found');
    }

    await this.departmentRepository.delete(id);

    await this.auditLogService.log({
      userId: operatorId,
      action: AuditAction.DELETE,
      entity: 'Department',
      entityId: id,
    });
  }
}
