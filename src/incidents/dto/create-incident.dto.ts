import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { Gravite } from '../../common/enums/index.js';

export class CreateIncidentDto {
    @ApiProperty({ example: 'Mur non conforme' })
    @IsString()
    @IsNotEmpty()
    title: string;

    @ApiProperty({ example: 'Le mur du RDC penche de 3 cm' })
    @IsString()
    @IsNotEmpty()
    description: string;

    @ApiProperty({ enum: Gravite, example: Gravite.CRITIQUE })
    @IsEnum(Gravite)
    severity: Gravite;
}