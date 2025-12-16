import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TemplateDocument } from '../../entities/TemplateDocument';
import { InjectRepository } from '@nestjs/typeorm';
import { TemplateType } from '../../entities/TemplateDocument';

@Injectable()
export class TemplateService {
  constructor(
    @InjectRepository(TemplateDocument)
    private templateRepository: Repository<TemplateDocument>,
  ) {}

  /**
   * Retrieves the active template for a given document type
   * @param type The type of document (e.g., 'incoming', 'expense', 'report')
   * @returns The active template document or null if not found
   */
  async getActiveTemplateByType(type: TemplateType): Promise<TemplateDocument | null> {
    return await this.templateRepository.findOne({
      where: {
        type: type,
        isActive: true,
      },
      order: {
        createdAt: 'DESC', // In case multiple active templates exist, return the most recent
      },
    });
  }

  /**
   * Retrieves all templates for a given document type
   * @param type The type of document
   * @returns Array of templates for the given type
   */
  async getTemplatesByType(type: TemplateType): Promise<TemplateDocument[]> {
    return await this.templateRepository.find({
      where: {
        type: type,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  /**
   * Retrieves a specific template by ID
   * @param id The template ID
   * @returns The template document or null if not found
   */
  async getTemplateById(id: number): Promise<TemplateDocument | null> {
    return await this.templateRepository.findOne({
      where: {
        id: id,
      },
    });
  }

  /**
   * Creates a new template
   * @param templateData The data for the new template
   * @returns The created template
   */
  async createTemplate(templateData: Partial<TemplateDocument>): Promise<TemplateDocument> {
    const template = this.templateRepository.create(templateData);
    return await this.templateRepository.save(template);
  }

  /**
   * Updates an existing template
   * @param id The template ID
   * @param templateData The updated template data
   * @returns The updated template
   */
  async updateTemplate(id: number, templateData: Partial<TemplateDocument>): Promise<TemplateDocument> {
    await this.templateRepository.update(id, templateData);
    return await this.getTemplateById(id);
  }

  /**
   * Activates/deactivates a template
   * @param id The template ID
   * @param isActive Whether the template should be active
   * @returns The updated template
   */
  async updateTemplateStatus(id: number, isActive: boolean): Promise<TemplateDocument> {
    await this.templateRepository.update(id, { isActive });
    return await this.getTemplateById(id);
  }
}