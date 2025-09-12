import { Injectable,  CanActivate,  ExecutionContext, ForbiddenException } from "@nestjs/common";


@Injectable()
export class RolesGuard implements CanActivate{
    constructor (private readonly requiredRole : string){}

    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest();
        const role = request.headers['role']
        if (role === this.requiredRole) {
      return true; // allow
    }
    throw new ForbiddenException(`You must be ${this.requiredRole} to access this resource`);
    }
}