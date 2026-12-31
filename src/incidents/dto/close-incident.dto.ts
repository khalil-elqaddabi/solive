import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CloseIncidentDto {
    @ApiProperty({ example: 'Mur refait et vérifié le 31/12' })
    @IsString()
    @IsNotEmpty()
    closingComment: string;
}