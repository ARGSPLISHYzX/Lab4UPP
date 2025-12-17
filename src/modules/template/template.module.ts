import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TemplateController } from './template.controller';
import { TemplateDocument } from '../../entities/TemplateDocument';

@Module({
  imports: [
    TypeOrmModule.forFeature([TemplateDocument]),
  ],
  controllers: [TemplateController],
  providers: [],
  exports: [],
})
export class TemplateModule {}