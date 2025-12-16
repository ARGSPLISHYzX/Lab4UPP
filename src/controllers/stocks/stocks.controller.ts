import { Controller, Get, Query, HttpCode, HttpStatus, UsePipes, ValidationPipe } from '@nestjs/common';
import { StockService, StockItem } from '../../services/stock/stock.service';
import { GetStocksQueryDto } from '../../dto/get-stocks-query.dto';

@Controller('api/stocks')
export class StocksController {
  constructor(private readonly stockService: StockService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true }))
  async getStocks(@Query() query: GetStocksQueryDto): Promise<StockItem[]> {
    return await this.stockService.getStocks(query);
  }
}