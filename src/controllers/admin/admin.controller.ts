import { Controller, Get, UseGuards, UseInterceptors, HttpStatus, HttpCode } from '@nestjs/common';
import { AdminGuard } from '../guards/admin.guard';
import { AdminInterceptor } from '../interceptors/admin.interceptor';

@Controller('api/admin')
@UseGuards(AdminGuard)
@UseInterceptors(AdminInterceptor)
export class AdminController {
  @Get('users')
  @HttpCode(HttpStatus.OK)
  getUsers() {
    // This endpoint is protected and only accessible to admins
    return {
      message: 'This is an admin-only endpoint',
      data: [
        { id: 1, name: 'Admin User', email: 'admin@example.com', role: 'admin' },
        { id: 2, name: 'Regular User', email: 'user@example.com', role: 'user' }
      ]
    };
  }

  @Get('warehouses')
  @HttpCode(HttpStatus.OK)
  getWarehouses() {
    // This endpoint is also protected
    return {
      message: 'Warehouse data',
      data: [
        { id: 1, name: 'Main Warehouse', address: '123 Main St' },
        { id: 2, name: 'Secondary Warehouse', address: '456 Secondary St' }
      ]
    };
  }

  @Get('system-status')
  @HttpCode(HttpStatus.OK)
  getSystemStatus() {
    // System status endpoint for admins
    return {
      message: 'System status for administrators',
      status: 'All systems operational',
      uptime: '99.9%',
      lastUpdate: new Date().toISOString()
    };
  }
}