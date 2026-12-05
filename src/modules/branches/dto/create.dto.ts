import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, IsPhoneNumber, IsString, MaxLength, MinLength } from "class-validator";

export class CreateBranchDto {
    @ApiProperty()
    @IsString() 
    @MinLength(3)
    @MaxLength(50)
    name!: string;
    
    @ApiProperty()
    @IsPhoneNumber("UZ")
    phone!: string;

    @ApiProperty()
    @IsString()
    addres!: string;
}
     