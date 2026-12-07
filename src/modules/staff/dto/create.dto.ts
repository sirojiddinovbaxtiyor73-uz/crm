import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDateString, IsEmail, IsEnum, IsInt, IsPhoneNumber, IsString, MinLength } from "class-validator";
import { Roles } from "../../../generated/prisma/enums";

export class CreateStaffDto {

    @ApiProperty()
    @IsString()
    fullname!: string;

    @ApiProperty({ enum: Roles })
    @IsEnum(Roles)
    role!: Roles;

    @ApiProperty({ example: "+998901234567" })
    @IsPhoneNumber("UZ")
    phone!: string;

    @ApiProperty()
    @IsEmail()
    email!: string;

    @ApiProperty({ example: "2000-10-10" })
    @IsDateString()
    birthdate!: string;

    @ApiProperty()
    @IsString()
    @MinLength(6)
    password!: string;

    @ApiProperty({ example: 1 })
    @Type(() => Number)
    @IsInt()
    branch_id!: number;
}