import { ApiProperty } from "@nestjs/swagger"
import {  IsPhoneNumber, IsString,  MaxLength,  MinLength } from "class-validator"

export class CreateCreatorDto {
    @ApiProperty()
    @IsString()
    @MinLength(3)   
    @MaxLength(50)  
    fullname!: string

    @ApiProperty()
    @MinLength(6)
    @MaxLength(20)
    @IsString() 
    password!: string

    @ApiProperty()
    @IsPhoneNumber("UZ")
    phone!: string

}