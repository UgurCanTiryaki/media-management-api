import { IsEnum, IsMongoId } from 'class-validator';

export class UpdatePermissionsDto {
  @IsMongoId()
  userId: string;

  @IsEnum(['add', 'remove'])
  action: 'add' | 'remove';
}
