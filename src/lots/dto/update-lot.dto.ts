import { PartialType } from '@nestjs/swagger';
import { CreateLotDto } from './create-lot.dto.js';

export class UpdateLotDto extends PartialType(CreateLotDto) {}