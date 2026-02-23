import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsMongoId } from 'class-validator';

export enum PermissionAction {
  ADD = 'add',
  REMOVE = 'remove',
}

export class UpdatePermissionsDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  @IsMongoId()
  userId: string;

  @ApiProperty({ enum: PermissionAction, example: PermissionAction.ADD })
  @IsEnum(PermissionAction)
  action: PermissionAction;
}
