import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { StatutChantier } from '../../common/enums/index.js';

export class CreateChantierDto {
  @ApiProperty({ example: 'Résidence Les Orangers' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Construction R+4, gros œuvre et finitions' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 'Zone industrielle, Youssoufia' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiPropertyOptional({ enum: StatutChantier, default: StatutChantier.PLANIFIE })
  @IsOptional()
  @IsEnum(StatutChantier)
  status?: StatutChantier;

  @ApiProperty({ example: '2026-01-05' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2026-06-30' })
  @IsDateString()
  endDate: string;

  @ApiProperty({ example: '64f1a2b3c4d5e6f7a8b9c0d1', description: 'Id of the assigned chef de chantier' })
  @IsMongoId()
  chef: string;
}