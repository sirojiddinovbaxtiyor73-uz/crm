import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsDateString, IsInt, IsNumber, IsOptional, IsString } from "class-validator";
import { WeekDays } from "../../../generated/prisma/enums";
import { Transform } from "class-transformer";

export class CreateGroupDto {

    @ApiProperty()
    @IsString()
    name!: string;

    @ApiProperty()
    @IsNumber()
    course_id!: number;

    @ApiProperty()
    @IsNumber()
    room_id!: number;

    @ApiProperty()
    @IsString()
    start_time!: string;

    @ApiProperty()
    @IsDateString()
    start_date!: Date;

    @ApiProperty()
    @IsArray()
    week_days!: WeekDays[];


    @ApiProperty({ type: [Number], required: false, example: [1, 2] })
    @IsOptional()
    @Transform(({ value }) => {
        if (value === undefined || value === "") return undefined
        const list = Array.isArray(value) ? value : [value]
        return list
            .flatMap((v) => String(v).split(","))
            .map((v) => v.trim())
            .filter((v) => v !== "")
            .map(Number)
    })
    @IsArray()
    @IsInt({ each: true })
    teacherIds?: number[]

    @ApiProperty({ type: [Number], required: false, example: [1, 2] })
    @IsOptional()
    @Transform(({ value }) => {
        if (value === undefined || value === "") return undefined
        const list = Array.isArray(value) ? value : [value]
        return list
            .flatMap((v) => String(v).split(","))
            .map((v) => v.trim())
            .filter((v) => v !== "")
            .map(Number)
    })
    @IsArray()
    @IsInt({ each: true })
    studentIds?: number[]



}