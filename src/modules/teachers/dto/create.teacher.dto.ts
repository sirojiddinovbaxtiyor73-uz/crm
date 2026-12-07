import { ApiProperty } from "@nestjs/swagger"
import { Transform, Type } from "class-transformer"
import { IsArray, IsDateString, IsEmail, IsEnum, IsInt, IsOptional, IsPhoneNumber, IsString, MinLength } from "class-validator"
import { Gender } from "../../../generated/prisma/enums"

export class CreateTeacherDto {

    @ApiProperty()
    @IsString()
    fullname!: string

    @ApiProperty()
    @IsPhoneNumber("UZ")
    phone!: string

    @ApiProperty()
    @IsEmail()
    email!: string

    @ApiProperty()
    @IsDateString()
    birthdate!: string

    @ApiProperty()
    @IsEnum(Gender)
    gender!: Gender

    @ApiProperty()
    @IsString()
    @MinLength(6)
    password!: string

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
    groupIds?: number[]

    @ApiProperty({ type: Number })
    @Type(() => Number)
    @IsInt()
    branch_id!: number
}