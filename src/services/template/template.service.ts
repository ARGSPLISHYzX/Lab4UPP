import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TemplateDocument, TemplateType } from '../entities/TemplateDocument';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class TemplateService {
  constructor(
    @InjectRepository(TemplateDocument)
    private templateRepository: Repository<TemplateDocument>,
  ) {}

  /**
   * Gets the active template for a specific document type
   * @param type The type of document (incoming, expense, report, invoice)
   * @returns The active template or null if not found
   */
  async getActiveTemplateByType(type: TemplateType): Promise<TemplateDocument | null> {
    return await this.templateRepository.findOne({
      where: {
        type: type,
        isActive: true,
      },
      order: {
        createdAt: 'DESC', // If multiple active templates exist, get the newest one
      },
    });
  }

  /**
   * Gets all templates of a specific type
   * @param type The type of document
   * @returns Array of templates
   */
  async getTemplatesByType(type: TemplateType): Promise<TemplateDocument[]> {
    return await this.templateRepository.find({
      where: {
        type: type,
        isActive: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  /**
   * Gets a template by its ID
   * @param id The template ID
   * @returns The template or null if not found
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
   * @param templateData The template data
   * @returns The created template
   */
  async createTemplate(templateData: Partial<TemplateDocument>): Promise<TemplateDocument> {
    const template = new TemplateDocument();
    
    Object.assign(template, {
      ...templateData,
      createdAt: new Date(),
    });
    
    return await this.templateRepository.save(template);
  }
}