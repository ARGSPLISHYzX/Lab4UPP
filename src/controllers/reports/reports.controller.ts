import { Controller, Get, Query, HttpCode, HttpStatus, UsePipes, ValidationPipe, Res } from '@nestjs/common';
import { Response } from 'express';
import * as ExcelJS from 'exceljs';
import { ReportsService, StockReportItem, ExpiredReportItem, MovementHistoryItem } from '../../services/reports/reports.service';
import { IsNumberString, IsOptional, IsDateString, IsString } from 'class-validator';

class ReportsQueryDto {
  @IsNumberString()
  @IsOptional()
  warehouseId?: string;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;

  @IsString()
  @IsOptional()
  category?: string;
}

@Controller('api/reports')
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
  ) {}

  @Get('stock')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true }))
  async getStockReport(@Query() query: ReportsQueryDto): Promise<StockReportItem[]> {
    const warehouseId = query.warehouseId ? parseInt(query.warehouseId, 10) : undefined;
    const category = query.category;
    const startDate = query.startDate ? new Date(query.startDate) : undefined;
    const endDate = query.endDate ? new Date(query.endDate) : undefined;

    return await this.reportsService.getStockReport(warehouseId, category, startDate, endDate);
  }

  @Get('expired')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true }))
  async getExpiredReport(@Query() query: ReportsQueryDto): Promise<ExpiredReportItem[]> {
    const warehouseId = query.warehouseId ? parseInt(query.warehouseId, 10) : undefined;
    const category = query.category;
    const startDate = query.startDate ? new Date(query.startDate) : undefined;
    const endDate = query.endDate ? new Date(query.endDate) : undefined;

    return await this.reportsService.getExpiredReport(warehouseId, category, startDate, endDate);
  }

  @Get('movements')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true }))
  async getMovementHistory(@Query() query: ReportsQueryDto): Promise<MovementHistoryItem[]> {
    const startDate = query.startDate ? new Date(query.startDate) : undefined;
    const endDate = query.endDate ? new Date(query.endDate) : undefined;

    return await this.reportsService.getMovementHistory(startDate, endDate);
  }

  @Get('stock/export')
  @HttpCode(HttpStatus.OK)
  async exportStockReport(@Res() res: Response, @Query() query: ReportsQueryDto): Promise<void> {
    const warehouseId = query.warehouseId ? parseInt(query.warehouseId, 10) : undefined;
    const category = query.category;
    const startDate = query.startDate ? new Date(query.startDate) : undefined;
    const endDate = query.endDate ? new Date(query.endDate) : undefined;

    const stockReport = await this.reportsService.getStockReport(warehouseId, category, startDate, endDate);

    // Create a new workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Stock Report');

    // Define columns
    worksheet.columns = [
      { header: 'Артикул', key: 'sku', width: 15 },
      { header: 'Наименование', key: 'name', width: 30 },
      { header: 'Категория', key: 'category', width: 20 },
      { header: 'Остаток', key: 'totalQuantity', width: 15 },
      { header: 'Склад', key: 'warehouseId', width: 15 },
    ];

    // Add each stock item to the worksheet
    stockReport.forEach(item => {
      worksheet.addRow({
        sku: item.sku,
        name: item.name,
        category: item.category,
        totalQuantity: item.totalQuantity,
        warehouseId: item.warehouseId,
      });
    });

    // Set response headers for file download
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=stock_report.xlsx'
    );

    // Write the Excel file to the response
    await workbook.xlsx.write(res);

    // End the response
    res.end();
  }

  @Get('dashboard')
  @HttpCode(HttpStatus.OK)
  async getDashboardData(): Promise<any> {
    const totalStock = await this.reportsService.getTotalStockCount();
    const expiredBatchesCount = await this.reportsService.getExpiredBatchesCount();
    const recentMovementsCount = await this.reportsService.getRecentMovementsCount(24);

    return {
      totalStock,
      expiredBatchesCount,
      recentMovementsCount,
    };
  }
}