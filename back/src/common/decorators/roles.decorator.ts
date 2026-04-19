// src/common/decorators/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';
import { Role } from '../enums/role.enum';

export const ROLES_KEY = 'roles';
// @Roles(Role.ADMIN) 형태로 사용하여 권한을 제한합니다.
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
