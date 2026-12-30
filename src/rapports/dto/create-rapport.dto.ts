import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateRapportDto {
  @ApiProperty({ example: '2026-12-30', description: 'Date du rapport' })
  @IsDateString()
  date: string;

  @ApiProperty({ example: 'Ensoleillé', description: 'Météo du jour' })
  @IsString()
  @IsNotEmpty()
  weather: string;

  @ApiProperty({ example: 12, description: 'Effectif présent sur le chantier' })
  @IsInt()
  @Min(0)
  workforce: number;

  @ApiProperty({
    example: 'Coulage de la dalle du rez-de-chaussée terminé',
    description: 'Commentaire du jour',
  })
  @IsString()
  @IsNotEmpty()
  comment: string;

  @ApiProperty({
    example: 45,
    minimum: 0,
    maximum: 100,
    description: 'Avancement observé (%)',
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  progress: number;
}
