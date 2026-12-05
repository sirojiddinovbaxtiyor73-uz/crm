import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNumber, IsPositive, IsString } from "class-validator";

export class CreateRoomDto {
    @ApiProperty()
    @IsString()
    name: string;

    @ApiProperty()
    @IsNumber()
    @IsPositive()
    @IsInt()
    capacity: number;
}