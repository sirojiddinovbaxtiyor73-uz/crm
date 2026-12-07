import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { ArrayNotEmpty, IsArray,  IsInt, IsNumber, IsPositive, IsString } from "class-validator";

export class CreateCourseDto {
    @ApiProperty()
    @IsString()
    name!: string

    @ApiProperty()
    @IsNumber()
    duration_hours!: number

    @ApiProperty()
    @IsNumber()
    duration_month!: number

    @ApiProperty()
    @IsNumber()
    @IsPositive()
    price!: number

    @ApiProperty()
    @IsString()
    description!: string

    @ApiProperty({ type: [Number], example: [1,2] })
    @IsArray()
    @ArrayNotEmpty()
    @Type(() => Number)
    @IsInt({ each: true })
    branchIds: number[];
}
