import { Controller, Get, Post, Put, Delete, Body, Param, HttpCode, HttpStatus, UsePipes, ValidationPipe } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TemplateDocument } from '../../entities/TemplateDocument';
import { IsString, IsNotEmpty, IsOptional, IsIn } from 'class-validator';

class CreateTemplateDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsIn(['incoming', 'expense', 'inventory_act', 'transfer'])
  templateType: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsString()
  @IsOptional()
  description?: string;
}

class UpdateTemplateDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  @IsIn(['incoming', 'expense', 'inventory_act', 'transfer'])
  templateType?: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsString()
  @IsOptional()
  description?: string;
}

@Controller('api/templates')
export class TemplateController {
  constructor(
    @InjectRepository(TemplateDocument)
    private templateRepository: Repository<TemplateDocument>,
  ) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllTemplates(): Promise<TemplateDocument[]> {
    return await this.templateRepository.find();
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getTemplate(@Param('id') id: number): Promise<TemplateDocument> {
    return await this.templateRepository.findOne({
      where: { id: Number(id) },
    });
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true }))
  async createTemplate(@Body() dto: CreateTemplateDto): Promise<TemplateDocument> {
    const template = new TemplateDocument();
    template.name = dto.name;
    template.templateType = dto.templateType;
    template.content = dto.content;
    template.description = dto.description || '';
    
    return await this.templateRepository.save(template);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true }))
  async updateTemplate(
    @Param('id') id: number,
    @Body() dto: UpdateTemplateDto,
  ): Promise<TemplateDocument> {
    const template = await this.templateRepository.findOne({
      where: { id: Number(id) },
    });

    if (!template) {
      throw new Error(`Template with id ${id} not found`);
    }

    if (dto.name !== undefined) template.name = dto.name;
    if (dto.templateType !== undefined) template.templateType = dto.templateType;
    if (dto.content !== undefined) template.content = dto.content;
    if (dto.description !== undefined) template.description = dto.description;

    return await this.templateRepository.save(template);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async deleteTemplate(@Param('id') id: number): Promise<void> {
    await this.templateRepository.delete(id);
  }
}