import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsMongoId } from 'class-validator';

export class UpdatePermissionsDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  @IsMongoId()
  userId: string;

  @ApiProperty({ enum: ['add', 'remove'], example: 'add' })
  @IsEnum(['add', 'remove'])
  action: 'add' | 'remove';
}
