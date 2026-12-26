import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateLotDto {
    @ApiProperty({ example: 'Gros œuvre' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ example: 'Fondations, poteaux et dalles R+4' })
    @IsString()
    @IsNotEmpty()
    description: string;

    @ApiProperty({ example: 850000, description: 'Budget prévisionnel (MAD)' })
    @IsNumber()
    @Min(0)
    budget: number;

    @ApiPropertyOptional({ example: 0, minimum: 0, maximum: 100 })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(100)
    progress?: number;
}