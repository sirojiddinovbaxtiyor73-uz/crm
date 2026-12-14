import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsNumber, IsPhoneNumber, IsString, MinLength } from "class-validator"

export class ForgetPasswordDto {
    @ApiProperty({ example: "+998888902010" })
    @IsNotEmpty()
    @IsPhoneNumber("UZ")
    phone!: string

    @ApiProperty({ example: "16032010" })
    @IsString()
    @IsNotEmpty()
    @MinLength(6)
    newPassword!: string

    @ApiProperty()
    @IsNumber()
    code!: number
}

export class SendOtpDto {
    @ApiProperty({ example: "+998888902010" })
    @IsNotEmpty()
    @IsPhoneNumber("UZ")
    phone!: string
}