import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsPhoneNumber, IsString, MinLength } from "class-validator"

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
}

export class SendOtpDto {
    @ApiProperty({ example: "+998888902010" })
    @IsNotEmpty()
    @IsPhoneNumber("UZ")
    phone!: string
}