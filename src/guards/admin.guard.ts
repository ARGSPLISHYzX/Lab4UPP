import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    
    // Check if user exists and has admin role
    if (!request.user) {
      return false;
    }
    
    // Check if the user role is 'admin'
    const isAdmin = request.user.role === 'admin';
    
    if (!isAdmin) {
      // Optionally set response status for forbidden access
      request.forbidden = true;
    }
    
    return isAdmin;
  }
}