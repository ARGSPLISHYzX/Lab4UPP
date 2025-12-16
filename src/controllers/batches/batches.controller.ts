import { Controller, Post, Body, HttpCode, HttpStatus, UsePipes, ValidationPipe } from '@nestjs/common';
import { BatchService } from '../../services/batch/batch.service';
import { Batch } from '../../entities/Batch';
import { CreateBatchDto } from '../../dto/create-batch.dto';

@Controller('api/batches')
export class BatchesController {
  constructor(private readonly batchService: BatchService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new ValidationPipe({ transform: true }))
  async createBatch(@Body() createBatchDto: CreateBatchDto): Promise<Batch> {
    return await this.batchService.createBatch(createBatchDto);
  }
}