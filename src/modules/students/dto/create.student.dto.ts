import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsDateString, IsEmail, IsEnum, IsInt, IsNotEmpty, IsOptional, IsPhoneNumber, IsString, MinLength } from "class-validator";
import { Gender } from "../../../generated/prisma/browser";
import { Transform, Type } from "class-transformer";

export class CreateStudentDto {
    @ApiProperty({ example: "John Doe" })
    @IsString()
    @IsNotEmpty()
    fullname!: string

    @ApiProperty({ example: "+998901234567" })
    @IsPhoneNumber("UZ")
    @IsNotEmpty()
    phone!: string

    @ApiProperty({ example: "john.doe@example.com" })
    @IsEmail()
    @IsNotEmpty()
    email!: string

    @ApiProperty({ example: "password123" })
    @IsString()
    @IsNotEmpty()
    @MinLength(6)
    password!: string

    @ApiProperty({ example: "1990-01-01" })
    @IsDateString()
    birthdate!: Date

    @ApiProperty()
    @IsEnum(Gender)
    gender!: Gender

    @ApiProperty()
    photo!: string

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

    @ApiProperty()
    @Type(() => Number)
    @IsInt()
    branch_id!: number
}