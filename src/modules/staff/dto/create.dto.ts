import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsEmail, IsEnum, IsNumber, IsPhoneNumber, IsString, IsStrongPassword } from "class-validator";
import { Roles } from "../../../generated/prisma/enums";

export class CreateStaffDto {

    @ApiProperty()
    @IsString()
    fullname!: string;

    @ApiProperty()
    @IsEnum(Roles)
    role!: Roles;

    @ApiProperty()
    @IsPhoneNumber("UZ")
    phone!: string;

    @ApiProperty()
    @IsEmail()
    email!: string;

    @ApiProperty({ example: "2000-10-10" })
    @IsDateString()
    birthdate!: Date;

    @ApiProperty()
    @IsString()
    password!: string;

    @ApiProperty()
    @IsNumber()
    branch_id!: number;


}