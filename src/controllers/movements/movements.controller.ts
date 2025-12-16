import { Controller, Post, Body, HttpCode, HttpStatus, UsePipes, ValidationPipe } from '@nestjs/common';
import { MovementService } from '../../services/movement/movement.service';
import { LocationHistory } from '../../entities/location/LocationHistory';
import { CreateMovementDto } from '../../dto/create-movement.dto';

@Controller('api/movements')
export class MovementsController {
  constructor(private readonly movementService: MovementService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new ValidationPipe({ transform: true }))
  async createMovement(@Body() createMovementDto: CreateMovementDto): Promise<LocationHistory> {
    return await this.movementService.createMovement(createMovementDto);
  }
}