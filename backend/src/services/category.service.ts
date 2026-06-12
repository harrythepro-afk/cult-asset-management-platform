import { CategoryRepository } from '../repositories/category.repository';
import { AuditLogService } from './auditLog.service';
import { ApiError } from '../utils/apiError';
import { AuditAction } from '@prisma/client';

export class CategoryService {
  private categoryRepository = new CategoryRepository();
  private auditLogService = new AuditLogService();

  async getCategoryById(id: string) {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw ApiError.notFound('Category not found');
    }
    return category;
  }

  async getCategories(params: {
    skip: number;
    take: number;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
  }) {
    const data = await this.categoryRepository.findMany(params);
    const total = await this.categoryRepository.count(params);
    return { data, total };
  }

  async createCategory(data: any, operatorId: string) {
    const existing = await this.categoryRepository.findByName(data.name);
    if (existing) {
      throw ApiError.conflict('Category with this name already exists');
    }

    const category = await this.categoryRepository.create({
      name: data.name,
      description: data.description || null,
      icon: data.icon || null,
    });

    await this.auditLogService.log({
      userId: operatorId,
      action: AuditAction.CREATE,
      entity: 'Category',
      entityId: category.id,
      newValues: category,
    });

    return category;
  }

  async updateCategory(id: string, data: any, operatorId: string) {
    const existingCategory = await this.categoryRepository.findById(id);
    if (!existingCategory) {
      throw ApiError.notFound('Category not found');
    }

    if (data.name && data.name !== existingCategory.name) {
      const nameTaken = await this.categoryRepository.findByName(data.name);
      if (nameTaken) {
        throw ApiError.conflict('Category with this name already exists');
      }
    }

    const category = await this.categoryRepository.update(id, {
      name: data.name,
      description: data.description !== undefined ? data.description : undefined,
      icon: data.icon !== undefined ? data.icon : undefined,
      isActive: data.isActive !== undefined ? data.isActive : undefined,
    });

    await this.auditLogService.log({
      userId: operatorId,
      action: AuditAction.UPDATE,
      entity: 'Category',
      entityId: id,
      oldValues: existingCategory,
      newValues: category,
    });

    return category;
  }

  async deleteCategory(id: string, operatorId: string) {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw ApiError.notFound('Category not found');
    }

    // You could also check if there are assets attached to this category
    await this.categoryRepository.delete(id);

    await this.auditLogService.log({
      userId: operatorId,
      action: AuditAction.DELETE,
      entity: 'Category',
      entityId: id,
    });
  }
}
