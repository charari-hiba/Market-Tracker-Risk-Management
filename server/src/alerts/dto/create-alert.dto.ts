import { IsString, IsNumber, IsIn } from 'class-validator';

export class CreateAlertDto {
    @IsString()
    asset: string;

    @IsIn(['above', 'below'])
    condition: string;

    @IsNumber()
    target: number;
}
